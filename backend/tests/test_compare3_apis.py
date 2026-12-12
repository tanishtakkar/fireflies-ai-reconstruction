"""Backend integration tests for COMPARE3 endpoints (Channels, AI Skills Preview, Voice Agent Chat, Email Assistant Chat)."""
from __future__ import annotations

from fastapi.testclient import TestClient


def test_channels_crud_validation_and_meeting_protection(test_client: TestClient) -> None:
    client = test_client
    # 1. Create a channel
    res = client.post("/api/v1/channels", json={"name": "  Product Sync  ", "is_private": True})
    assert res.status_code == 201
    ch = res.json()
    assert ch["name"] == "Product Sync"
    assert ch["slug"] == "product-sync"
    assert ch["is_private"] is True
    assert ch["meeting_count"] == 0
    ch_id = ch["id"]

    # 2. Duplicate rejected with 409
    dup = client.post("/api/v1/channels", json={"name": "product sync", "is_private": False})
    assert dup.status_code == 409

    # 3. Invalid characters rejected with 422
    bad = client.post("/api/v1/channels", json={"name": "!!!bad$$$", "is_private": False})
    assert bad.status_code == 422

    # 4. Create a meeting and add to channel
    m_res = client.post(
        "/api/v1/meetings",
        json={"title": "Channel Protection Check", "platform": "zoom", "status": "completed"},
    )
    assert m_res.status_code == 201
    m_id = m_res.json()["id"]

    add_res = client.post(f"/api/v1/channels/{ch_id}/meetings/{m_id}")
    assert add_res.status_code == 200
    assert add_res.json()["meeting_count"] == 1
    assert m_id in add_res.json()["meeting_ids"]

    # 5. Rename channel
    upd = client.patch(f"/api/v1/channels/{ch_id}", json={"name": "Engineering Sync", "is_private": False})
    assert upd.status_code == 200
    assert upd.json()["name"] == "Engineering Sync"
    assert upd.json()["is_private"] is False

    # 6. Search channels
    listed = client.get("/api/v1/channels?q=Engineering")
    assert listed.status_code == 200
    assert any(item["id"] == ch_id for item in listed.json()["items"])

    # 7. Delete channel -> meeting MUST still exist!
    del_res = client.delete(f"/api/v1/channels/{ch_id}")
    assert del_res.status_code == 204
    m_check = client.get(f"/api/v1/meetings/{m_id}")
    assert m_check.status_code == 200
    assert m_check.json()["title"] == "Channel Protection Check"


def test_ai_skills_preview_from_real_persisted_meetings(test_client: TestClient) -> None:
    client = test_client
    m1 = client.post(
        "/api/v1/meetings",
        json={"title": "Preview Meeting Alpha", "platform": "zoom", "status": "completed"},
    ).json()["id"]
    m2 = client.post(
        "/api/v1/meetings",
        json={"title": "Preview Meeting Beta", "platform": "google_meet", "status": "completed"},
    ).json()["id"]

    res = client.post(
        "/api/v1/ai-skills/preview",
        json={"prompt": "Extract key engineering decisions", "meeting_ids": [m1, m2]},
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["results"]) == 2
    assert body["results"][0]["meeting_id"] == m1
    assert body["results"][1]["meeting_id"] == m2
    assert body["generator"] in ("local-extractive-demo", "groq_responses", "openai_responses")


def test_demo_request_validation_persistence_and_deduplication(test_client: TestClient) -> None:
    client = test_client
    bad = client.post("/api/v1/demo-requests", json={"email": "not-an-email"})
    assert bad.status_code == 422

    first = client.post("/api/v1/demo-requests", json={"email": "Alex.Lead@Acme.Demo"})
    assert first.status_code == 201
    b1 = first.json()
    assert b1["email"] == "alex.lead@acme.demo"
    assert b1["already_recorded"] is False
    assert "local demonstration" in b1["message"].lower()

    second = client.post("/api/v1/demo-requests", json={"email": "alex.lead@acme.demo"})
    assert second.status_code == 201
    b2 = second.json()
    assert b2["already_recorded"] is True
    assert b2["id"] == b1["id"]
