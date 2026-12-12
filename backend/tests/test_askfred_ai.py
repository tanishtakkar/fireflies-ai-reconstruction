"""Comprehensive deterministic tests for AskFred Conversational AI (18 required scenarios)."""
from __future__ import annotations

import asyncio
import json
from typing import Any, AsyncIterator, Callable

import pytest
from fastapi.testclient import TestClient

from app.seed import seed_database
from app.services.ai.conversation_service import ConversationService
from app.services.ai.provider import (
    AIProviderError,
    AIRateLimitError,
    ProviderEvent,
    ProviderTextDelta,
    ProviderToolCall,
    ProviderTurnComplete,
)
from app.services.ai.tool_executor import ToolExecutor


class MockAIProvider:
    """Injectable deterministic AI provider for automated unit & integration tests."""

    def __init__(
        self,
        *,
        configured: bool = True,
        model: str = "mock-gpt-4.1-mini",
        handler: Callable[[list[dict[str, Any]], int], list[ProviderEvent]] | None = None,
        raise_error: Exception | None = None,
    ) -> None:
        self._configured = configured
        self._model = model
        self._handler = handler
        self._raise_error = raise_error
        self.recorded_inputs: list[list[dict[str, Any]]] = []
        self._turn_index = 0

    @property
    def is_configured(self) -> bool:
        return self._configured

    @property
    def model_name(self) -> str:
        return self._model

    async def stream_turn(
        self,
        *,
        instructions: str,
        input_items: list[dict[str, Any]],
        tools: list[dict[str, Any]],
        max_output_tokens: int,
    ) -> AsyncIterator[ProviderEvent]:
        self.recorded_inputs.append(list(input_items))
        turn = self._turn_index
        self._turn_index += 1

        if self._raise_error is not None:
            raise self._raise_error

        assert self._handler is not None
        for ev in self._handler(input_items, turn):
            yield ev


def _parse_sse(raw_text: str) -> list[tuple[str, dict[str, Any]]]:
    events: list[tuple[str, dict[str, Any]]] = []
    cur_event = ""
    for line in raw_text.splitlines():
        if line.startswith("event: "):
            cur_event = line[len("event: "):].strip()
        elif line.startswith("data: "):
            events.append((cur_event, json.loads(line[len("data: "):])))
    return events


@pytest.fixture()
def seeded_ai_client(test_client: TestClient) -> TestClient:
    with test_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        seed_database(db)
    return test_client


def _install_mock(client: TestClient, provider: MockAIProvider) -> ConversationService:
    svc = ConversationService(client.app.state.settings, provider)  # type: ignore[attr-defined]
    client.app.state.chat_service = svc  # type: ignore[attr-defined]
    return svc


def test_01_greeting_response_no_tool_calls(seeded_ai_client: TestClient) -> None:
    provider = MockAIProvider(
        handler=lambda _inp, _t: [
            ProviderTextDelta("Hi! "),
            ProviderTextDelta("How can I help you today?"),
            ProviderTurnComplete(model="mock-gpt-4.1-mini", input_tokens=12, output_tokens=8, total_tokens=20),
        ]
    )
    _install_mock(seeded_ai_client, provider)
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(f"/api/v1/chat/conversations/{conv['id']}/messages/stream", json={"content": "hi"})
    assert res.status_code == 200
    events = _parse_sse(res.text)
    names = [e[0] for e in events]
    assert "tool_status" not in names
    assert "message_start" in names and "message_complete" in names
    complete = [p for n, p in events if n == "message_complete"][0]
    assert complete["content"] == "Hi! How can I help you today?"
    assert complete["tools"] == []


def test_02_general_knowledge_no_meeting_search(seeded_ai_client: TestClient) -> None:
    provider = MockAIProvider(
        handler=lambda _inp, _t: [
            ProviderTextDelta("EBITDA stands for Earnings Before Interest, Taxes, Depreciation, and Amortization."),
            ProviderTurnComplete(model="mock-gpt-4.1-mini", total_tokens=30),
        ]
    )
    _install_mock(seeded_ai_client, provider)
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "Explain EBITDA."},
    )
    events = _parse_sse(res.text)
    assert all(n != "tool_status" for n, _ in events)
    complete = [p for n, p in events if n == "message_complete"][0]
    assert "Earnings Before Interest" in complete["content"]


def test_03_ambiguous_message_clarification(seeded_ai_client: TestClient) -> None:
    provider = MockAIProvider(
        handler=lambda _inp, _t: [
            ProviderTextDelta("Which meeting or task would you like me to check?"),
            ProviderTurnComplete(model="mock-gpt-4.1-mini", total_tokens=15),
        ]
    )
    _install_mock(seeded_ai_client, provider)
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "Can you check that thing?"},
    )
    complete = [p for n, p in _parse_sse(res.text) if n == "message_complete"][0]
    assert "Which meeting" in complete["content"]


def test_04_and_11_relevant_meeting_search_and_stream_sequence(seeded_ai_client: TestClient) -> None:
    def handler(inp: list[dict[str, Any]], turn: int) -> list[ProviderEvent]:
        if turn == 0:
            return [
                ProviderTurnComplete(
                    model="mock-gpt-4.1-mini",
                    tool_calls=[
                        ProviderToolCall(
                            call_id="call_1",
                            name="search_meetings",
                            arguments_json=json.dumps({"query": "Product Strategy"}),
                        )
                    ],
                )
            ]
        # Verify tool output was fed back to the model
        tool_out = [i for i in inp if i.get("type") == "function_call_output"][0]["output"]
        assert "Product Strategy Review" in tool_out
        return [
            ProviderTextDelta("In **Product Strategy Review**, the team aligned on FTS5 search and Q1 priorities."),
            ProviderTurnComplete(model="mock-gpt-4.1-mini", total_tokens=60),
        ]

    _install_mock(seeded_ai_client, MockAIProvider(handler=handler))
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "What happened in the Product Strategy meeting?"},
    )
    events = _parse_sse(res.text)
    names = [n for n, _ in events]
    assert names[0] == "message_start"
    assert "tool_status" in names
    assert "tool_result" in names
    assert "text_delta" in names
    assert names[-1] == "message_complete"


def test_06_transcript_retrieval_tool(seeded_ai_client: TestClient) -> None:
    with seeded_ai_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        outcome = ToolExecutor().execute(db, "search_transcript", json.dumps({"query": "FTS5"}))
    assert outcome.ok is True
    data = json.loads(outcome.output_json)
    assert data["total"] >= 1
    assert data["hits"][0]["timestamp"] is not None


def test_07_list_tasks_tool(seeded_ai_client: TestClient) -> None:
    with seeded_ai_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        outcome = ToolExecutor().execute(db, "list_tasks", json.dumps({"status": "open"}))
    assert outcome.ok is True
    data = json.loads(outcome.output_json)
    assert data["total"] >= 1


def test_08_proposed_task_creation_requires_explicit_confirmation(seeded_ai_client: TestClient) -> None:
    meetings = seeded_ai_client.get("/api/v1/meetings").json()["items"]
    mid = meetings[0]["id"]
    before_count = len(seeded_ai_client.get("/api/v1/tasks").json())

    def handler(_inp: list[dict[str, Any]], turn: int) -> list[ProviderEvent]:
        if turn == 0:
            return [
                ProviderTurnComplete(
                    tool_calls=[
                        ProviderToolCall(
                            call_id="call_create",
                            name="create_task",
                            arguments_json=json.dumps(
                                {"meeting_id": mid, "title": "Call the client tomorrow", "priority": "high"}
                            ),
                        )
                    ]
                )
            ]
        return [
            ProviderTextDelta("I've prepared a task proposal for your confirmation."),
            ProviderTurnComplete(),
        ]

    _install_mock(seeded_ai_client, MockAIProvider(handler=handler))
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "Create a task to call the client tomorrow"},
    )
    events = _parse_sse(res.text)
    proposals = [p for n, p in events if n == "confirmation_required"]
    assert len(proposals) == 1
    assert proposals[0]["action_type"] == "create_task"

    # Task MUST NOT exist in SQLite yet before confirmation!
    assert len(seeded_ai_client.get("/api/v1/tasks").json()) == before_count

    # Now explicitly confirm via API
    confirm_res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/actions/confirm",
        json={
            "action_type": proposals[0]["action_type"],
            "arguments": proposals[0]["arguments"],
        },
    )
    assert confirm_res.status_code == 200
    assert confirm_res.json()["executed"] is True
    assert len(seeded_ai_client.get("/api/v1/tasks").json()) == before_count + 1


def test_09_and_10_persistent_history_and_multi_turn_context(seeded_ai_client: TestClient) -> None:
    provider = MockAIProvider(
        handler=lambda _inp, turn: [
            ProviderTextDelta(f"Reply turn {turn + 1}"),
            ProviderTurnComplete(model="mock-gpt-4.1-mini"),
        ]
    )
    _install_mock(seeded_ai_client, provider)
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "Find action items from investor meeting"},
    )
    seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "What about the second action item?"},
    )

    # Second provider call must include turn 1 user + assistant messages!
    assert len(provider.recorded_inputs) == 2
    second_turn_inputs = provider.recorded_inputs[1]
    assert len(second_turn_inputs) == 3
    assert second_turn_inputs[0]["role"] == "user"
    assert second_turn_inputs[1]["role"] == "assistant"
    assert second_turn_inputs[2]["content"] == "What about the second action item?"

    # Verify SQLite persistence & derived title
    detail = seeded_ai_client.get(f"/api/v1/chat/conversations/{conv['id']}").json()
    assert detail["conversation"]["title"] != "New Chat"
    assert len(detail["messages"]) == 4


def test_12_and_15_streaming_error_and_rate_limit(seeded_ai_client: TestClient) -> None:
    _install_mock(seeded_ai_client, MockAIProvider(raise_error=AIRateLimitError()))
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "hello"},
    )
    errs = [p for n, p in _parse_sse(res.text) if n == "error"]
    assert len(errs) == 1
    assert errs[0]["code"] == "AI_RATE_LIMITED"

    _install_mock(seeded_ai_client, MockAIProvider(raise_error=AIProviderError("Upstream fail")))
    res2 = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "retry"},
    )
    errs2 = [p for n, p in _parse_sse(res2.text) if n == "error"]
    assert errs2[0]["code"] == "AI_PROVIDER_ERROR"


def test_13_cancellation_marks_message_cancelled(seeded_ai_client: TestClient) -> None:
    class CancellingProvider(MockAIProvider):
        async def stream_turn(self, **kwargs: Any) -> AsyncIterator[ProviderEvent]:
            yield ProviderTextDelta("Partial response...")
            raise asyncio.CancelledError()

    svc = _install_mock(seeded_ai_client, CancellingProvider())
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()

    async def _run() -> None:
        gen = svc.stream_message(
            seeded_ai_client.app.state.session_factory,  # type: ignore[attr-defined]
            conv["id"],
            "Write a long essay",
        )
        with pytest.raises(asyncio.CancelledError):
            async for _ in gen:
                pass

    asyncio.run(_run())
    detail = seeded_ai_client.get(f"/api/v1/chat/conversations/{conv['id']}").json()
    assert detail["messages"][-1]["status"] == "cancelled"
    assert "Partial response" in detail["messages"][-1]["content"]


def test_14_missing_api_key_returns_not_configured(seeded_ai_client: TestClient) -> None:
    _install_mock(seeded_ai_client, MockAIProvider(configured=False))
    status_res = seeded_ai_client.get("/api/v1/chat/status").json()
    assert status_res["configured"] is False

    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={}).json()
    res = seeded_ai_client.post(
        f"/api/v1/chat/conversations/{conv['id']}/messages/stream",
        json={"content": "hi"},
    )
    errs = [p for n, p in _parse_sse(res.text) if n == "error"]
    assert len(errs) == 1
    assert errs[0]["code"] == "AI_NOT_CONFIGURED"


def test_16_and_17_tool_failure_and_invalid_arguments(seeded_ai_client: TestClient) -> None:
    executor = ToolExecutor()
    with seeded_ai_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        # Disallowed tool name
        disallowed = executor.execute(db, "execute_raw_sql", '{"sql": "DROP TABLE meetings"}')
        assert disallowed.ok is False
        assert "not allow-listed" in disallowed.output_json

        # Invalid JSON arguments
        bad_json = executor.execute(db, "search_meetings", "{not-json")
        assert bad_json.ok is False
        assert "Invalid arguments" in bad_json.output_json

        # Missing target meeting (graceful tool error)
        missing = executor.execute(db, "get_meeting_details", json.dumps({"meeting_id": "nonexistent-id"}))
        assert missing.ok is False
        assert "NOT_FOUND" in missing.output_json


def test_18_conversation_rename_and_delete(seeded_ai_client: TestClient) -> None:
    conv = seeded_ai_client.post("/api/v1/chat/conversations", json={"title": "Initial"}).json()
    renamed = seeded_ai_client.patch(
        f"/api/v1/chat/conversations/{conv['id']}", json={"title": "Q1 Strategy Thread"}
    )
    assert renamed.status_code == 200
    assert renamed.json()["title"] == "Q1 Strategy Thread"

    deleted = seeded_ai_client.delete(f"/api/v1/chat/conversations/{conv['id']}")
    assert deleted.status_code == 204
    assert seeded_ai_client.get(f"/api/v1/chat/conversations/{conv['id']}").status_code == 404


def test_19_groq_provider_factory_and_config() -> None:
    from app.core.config import Settings
    from app.services.ai.factory import build_ai_provider
    from app.services.ai.groq_provider import GroqResponsesProvider
    from app.services.ai.openai_provider import OpenAIResponsesProvider

    groq_cfg = Settings(
        _env_file=None,  # type: ignore[call-arg]
        ai_provider="groq",
        groq_api_key="",
        groq_base_url="https://api.groq.com/openai/v1",
        groq_model="openai/gpt-oss-120b",
    )
    provider = build_ai_provider(groq_cfg)
    assert isinstance(provider, GroqResponsesProvider)
    assert provider.provider_name == "groq_responses"
    assert provider.model_name == "openai/gpt-oss-120b"
    assert provider.base_url == "https://api.groq.com/openai/v1"
    assert provider.is_configured is False

    openai_cfg = Settings(
        _env_file=None,  # type: ignore[call-arg]
        ai_provider="openai",
        openai_api_key="",
        openai_model="gpt-4.1-mini",
    )
    provider2 = build_ai_provider(openai_cfg)
    assert isinstance(provider2, OpenAIResponsesProvider)
    assert provider2.provider_name == "openai_responses"
    assert provider2.model_name == "gpt-4.1-mini"


def test_20_groq_provider_tool_item_extractor_and_retry_after() -> None:
    from types import SimpleNamespace
    from app.services.ai.groq_provider import _extract_tool_call_from_item, _parse_retry_after

    tc_dict = _extract_tool_call_from_item(
        {
            "type": "function_call",
            "call_id": "call_groq_1",
            "name": "list_tasks",
            "arguments": '{"status":"open"}',
        }
    )
    assert tc_dict is not None
    assert tc_dict.call_id == "call_groq_1"
    assert tc_dict.name == "list_tasks"

    tc_obj = _extract_tool_call_from_item(
        SimpleNamespace(type="function_call", call_id="call_groq_2", name="search_meetings", arguments='{"query":"investor"}')
    )
    assert tc_obj is not None
    assert tc_obj.name == "search_meetings"
    assert _extract_tool_call_from_item({"type": "message", "content": "hi"}) is None

    fake_exc = SimpleNamespace(response=SimpleNamespace(headers={"retry-after": "12.5"}))
    assert _parse_retry_after(fake_exc) == 12.5  # type: ignore[arg-type]
