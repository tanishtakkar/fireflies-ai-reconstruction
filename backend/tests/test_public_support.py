"""Unit and security tests for the restricted public landing-page support chat API."""
from __future__ import annotations

import json
from typing import Any, AsyncIterator

from fastapi.testclient import TestClient

from app.core.security import rate_limiter
from app.services.ai.provider import (
    AIRateLimitError,
    ProviderEvent,
    ProviderTextDelta,
    ProviderTurnComplete,
)


class _FakePublicProvider:
    def __init__(self, *, configured: bool = True, fail_rate_limit: bool = False) -> None:
        self._configured = configured
        self._fail_rate_limit = fail_rate_limit
        self.recorded_calls: list[dict[str, Any]] = []

    @property
    def is_configured(self) -> bool:
        return self._configured

    @property
    def model_name(self) -> str:
        return "fake-public-model"

    async def stream_turn(
        self,
        *,
        instructions: str,
        input_items: list[dict[str, Any]],
        tools: list[dict[str, Any]],
        max_output_tokens: int,
    ) -> AsyncIterator[ProviderEvent]:
        self.recorded_calls.append(
            {
                "instructions": instructions,
                "input_items": input_items,
                "tools": tools,
                "max_output_tokens": max_output_tokens,
            }
        )
        if self._fail_rate_limit:
            raise AIRateLimitError("Rate limit hit", retry_after_seconds=12)
        yield ProviderTextDelta(delta="Fireflies automatically generates ")
        yield ProviderTextDelta(delta="structured meeting summaries and action items.")
        yield ProviderTurnComplete(model=self.model_name)


def _parse_sse(raw: str) -> list[tuple[str, dict[str, Any]]]:
    events: list[tuple[str, dict[str, Any]]] = []
    for block in raw.strip().split("\n\n"):
        if not block.strip():
            continue
        ev_type = "message"
        data_line = "{}"
        for line in block.splitlines():
            if line.startswith("event:"):
                ev_type = line.split(":", 1)[1].strip()
            elif line.startswith("data:"):
                data_line = line.split(":", 1)[1].strip()
        events.append((ev_type, json.loads(data_line)))
    return events


def test_public_support_status_accessible_without_auth(anon_client: TestClient) -> None:
    fake = _FakePublicProvider(configured=True)
    anon_client.app.state.chat_service._provider = fake  # type: ignore[union-attr]

    res = anon_client.get("/api/v1/public/support/status")
    assert res.status_code == 200
    body = res.json()
    assert body["operational"] is True
    assert body["model"] == "fake-public-model"
    assert "api_key" not in json.dumps(body).lower()


def test_public_support_chat_streams_with_zero_workspace_tools(anon_client: TestClient) -> None:
    fake = _FakePublicProvider(configured=True)
    anon_client.app.state.chat_service._provider = fake  # type: ignore[union-attr]

    res = anon_client.post(
        "/api/v1/public/support/chat",
        json={
            "message": "How do meeting summaries work?",
            "history": [{"role": "user", "content": "Hi"}],
            "locale": "es",
        },
    )
    assert res.status_code == 200
    assert "text/event-stream" in res.headers["content-type"]
    events = _parse_sse(res.text)
    deltas = [payload["delta"] for kind, payload in events if kind == "delta"]
    done = [payload for kind, payload in events if kind == "done"]
    assert "".join(deltas) == "Fireflies automatically generates structured meeting summaries and action items."
    assert len(done) == 1
    assert len(fake.recorded_calls) == 1
    assert fake.recorded_calls[0]["tools"] == []
    assert "Spanish" in fake.recorded_calls[0]["instructions"]


def test_public_support_chat_rejects_empty_and_oversized_messages(anon_client: TestClient) -> None:
    res_empty = anon_client.post("/api/v1/public/support/chat", json={"message": "   "})
    assert res_empty.status_code == 422

    res_long = anon_client.post("/api/v1/public/support/chat", json={"message": "x" * 2001})
    assert res_long.status_code == 422


def test_public_support_chat_handles_provider_rate_limit_honestly(anon_client: TestClient) -> None:
    fake = _FakePublicProvider(configured=True, fail_rate_limit=True)
    anon_client.app.state.chat_service._provider = fake  # type: ignore[union-attr]

    res = anon_client.post(
        "/api/v1/public/support/chat",
        json={"message": "Action items"},
    )
    assert res.status_code == 200
    events = _parse_sse(res.text)
    err_events = [payload for kind, payload in events if kind == "error"]
    assert len(err_events) == 1
    assert err_events[0]["code"] == "AI_RATE_LIMITED"


def test_public_support_chat_enforces_ip_rate_limit(anon_client: TestClient) -> None:
    rate_limiter.reset()
    fake = _FakePublicProvider(configured=True)
    anon_client.app.state.chat_service._provider = fake  # type: ignore[union-attr]

    for _ in range(20):
        ok = anon_client.post("/api/v1/public/support/chat", json={"message": "hello"})
        assert ok.status_code == 200

    blocked = anon_client.post("/api/v1/public/support/chat", json={"message": "hello again"})
    assert blocked.status_code == 429
    assert "retry-after" in {k.lower() for k in blocked.headers.keys()}
    rate_limiter.reset()
