"""Phase 7 automated backend tests for AI Skills, Voice Agents, Scheduler, Team, Notifications, Briefs, and Analytics."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.database import build_session_factory
from app.seed import seed_database


@pytest.fixture()
def seeded_client(test_client: TestClient) -> TestClient:
    with test_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        seed_database(db)
    return test_client


def test_ai_skills_crud_and_run(seeded_client: TestClient) -> None:
    client = seeded_client
    res = client.get("/api/v1/ai-skills")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] >= 8
    assert data["enabled_count"] >= 2

    # Create custom skill
    created = client.post(
        "/api/v1/ai-skills",
        json={
            "name": "Architecture Risk Radar",
            "category": "Engineering",
            "description": "Spot single points of failure and scaling bottlenecks.",
            "prompt_template": "Identify architecture risks, database bottlenecks, and migration plans.",
            "icon_color": "#7C4DFF",
            "is_enabled": True,
        },
    )
    assert created.status_code == 201
    skill = created.json()
    assert skill["is_custom"] is True
    assert skill["is_enabled"] is True

    # Toggle disable
    patched = client.patch(f"/api/v1/ai-skills/{skill['id']}", json={"is_enabled": False})
    assert patched.status_code == 200
    assert patched.json()["is_enabled"] is False

    # Run skill against a seeded meeting
    meetings = client.get("/api/v1/meetings").json()["items"]
    assert len(meetings) > 0
    run_res = client.post(
        f"/api/v1/ai-skills/{skill['id']}/run",
        json={"meeting_id": meetings[0]["id"]},
    )
    assert run_res.status_code == 200
    run_data = run_res.json()
    assert run_data["generator"] == "local-extractive-demo"
    assert len(run_data["highlights"]) >= 1

    # Delete custom skill
    deleted = client.delete(f"/api/v1/ai-skills/{skill['id']}")
    assert deleted.status_code == 204


def test_voice_agents_crud(seeded_client: TestClient) -> None:
    client = seeded_client
    res = client.get("/api/v1/voice-agents")
    assert res.status_code == 200
    assert res.json()["total"] >= 2

    created = client.post(
        "/api/v1/voice-agents",
        json={
            "name": "Demo Research Agent",
            "scope": "my",
            "template_type": "user_research",
            "instructions": "Ask users about their onboarding friction.",
            "greeting": "Hi! Quick 3-minute user research chat.",
            "voice_profile": "Nova (Neutral)",
            "language": "English (US)",
            "is_active": True,
        },
    )
    assert created.status_code == 201
    agent = created.json()
    assert agent["demo_runs_count"] == 0

    updated = client.patch(
        f"/api/v1/voice-agents/{agent['id']}",
        json={"is_active": False, "increment_demo_runs": True},
    )
    assert updated.status_code == 200
    assert updated.json()["is_active"] is False
    assert updated.json()["demo_runs_count"] == 1

    deleted = client.delete(f"/api/v1/voice-agents/{agent['id']}")
    assert deleted.status_code == 204


def test_scheduler_links_crud(seeded_client: TestClient) -> None:
    client = seeded_client
    res = client.get("/api/v1/scheduler-links")
    assert res.status_code == 200
    assert res.json()["total"] >= 2

    created = client.post(
        "/api/v1/scheduler-links",
        json={
            "title": "45-Min Architecture Deep Dive",
            "duration_minutes": 45,
            "availability_window": "Mon–Thu, 1:00 PM – 5:00 PM",
            "timezone": "America/New_York",
            "auto_join_fred": True,
            "description": "System design walkthrough.",
        },
    )
    assert created.status_code == 201
    link = created.json()
    assert link["slug"] == "45-min-architecture-deep-dive"

    patched = client.patch(f"/api/v1/scheduler-links/{link['id']}", json={"is_active": False})
    assert patched.status_code == 200
    assert patched.json()["is_active"] is False

    deleted = client.delete(f"/api/v1/scheduler-links/{link['id']}")
    assert deleted.status_code == 204


def test_team_members_and_notifications(seeded_client: TestClient) -> None:
    client = seeded_client
    team_res = client.get("/api/v1/team/members")
    assert team_res.status_code == 200
    assert team_res.json()["total"] >= 2

    invited = client.post(
        "/api/v1/team/members",
        json={"email": "qa.engineer@acme.demo", "role": "member"},
    )
    assert invited.status_code == 201
    member = invited.json()
    assert member["status"] == "invited"

    # Duplicate invite returns 409
    dup = client.post("/api/v1/team/members", json={"email": "qa.engineer@acme.demo", "role": "member"})
    assert dup.status_code == 409

    # Update role
    upd = client.patch(f"/api/v1/team/members/{member['id']}", json={"role": "viewer", "status": "active"})
    assert upd.status_code == 200
    assert upd.json()["role"] == "viewer"

    # Remove invited teammate
    rem = client.delete(f"/api/v1/team/members/{member['id']}")
    assert rem.status_code == 204

    # Notifications
    notifs = client.get("/api/v1/notifications")
    assert notifs.status_code == 200
    n_data = notifs.json()
    assert n_data["total"] >= 5
    first_id = n_data["items"][0]["id"]
    mark = client.patch(f"/api/v1/notifications/{first_id}", json={"is_read": True})
    assert mark.status_code == 200
    assert mark.json()["is_read"] is True

    all_read = client.post("/api/v1/notifications/read-all")
    assert all_read.status_code == 200
    assert all_read.json()["unread_count"] == 0


def test_grounded_briefs_and_analytics(seeded_client: TestClient) -> None:
    client = seeded_client
    daily = client.get("/api/v1/briefs/daily")
    assert daily.status_code == 200
    d = daily.json()
    assert d["total_meetings_analyzed"] >= 8
    assert len(d["recent_meetings"]) >= 1
    assert len(d["priority_tasks"]) >= 1

    prep = client.get("/api/v1/briefs/meeting-prep")
    assert prep.status_code == 200
    p = prep.json()
    assert len(p["items"]) >= 1
    assert len(p["items"][0]["participants"]) >= 1

    analytics = client.get("/api/v1/analytics/overview")
    assert analytics.status_code == 200
    a = analytics.json()
    assert a["total_meetings"] >= 8
    assert a["total_transcript_segments"] >= 100
    assert len(a["top_speakers"]) >= 1
