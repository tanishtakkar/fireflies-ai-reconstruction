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
    assert data["total"] >= 2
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
    assert res.json()["total"] >= 1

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
    assert team_res.json()["total"] >= 1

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
    assert n_data["total"] >= 2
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
    assert d["total_meetings_analyzed"] >= 3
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
    assert a["total_meetings"] >= 3
    assert a["total_transcript_segments"] >= 15
    assert len(a["top_speakers"]) >= 1


def test_safe_seed_pruning_preserves_user_created_records(seeded_client: TestClient) -> None:
    from app.seed import prune_obsolete_demo_seeds, seed_database

    # Create a genuine user meeting & chat conversation
    user_m = seeded_client.post(
        "/api/v1/meetings",
        json={"title": "User Created Architecture Review", "platform": "google_meet"},
    ).json()
    user_c = seeded_client.post("/api/v1/chat/conversations", json={"title": "User Thread"}).json()

    with seeded_client.app.state.session_factory() as db:  # type: ignore[attr-defined]
        prune_obsolete_demo_seeds(db)
        # Re-seeding must be 100% idempotent
        second = seed_database(db)
        assert second["created_meetings"] == 0
        assert second["created_segments"] == 0
        assert second["created_tasks"] == 0

    # User-created meeting & conversation MUST survive intact
    assert seeded_client.get(f"/api/v1/meetings/{user_m['id']}").status_code == 200
    assert seeded_client.get(f"/api/v1/chat/conversations/{user_c['id']}").status_code == 200


def test_meetings_date_range_filter_boundaries_and_invalid_range(seeded_client: TestClient) -> None:
    # Seeded dates: 2026-12-09 (Product Strategy), 2026-12-08 (Sprint Planning), 2026-12-07 (Investor Update)
    exact_day = seeded_client.get("/api/v1/meetings?date_from=2026-12-09&date_to=2026-12-09")
    assert exact_day.status_code == 200
    assert exact_day.json()["total"] == 1
    assert exact_day.json()["items"][0]["title"] == "Product Strategy Review"

    two_days = seeded_client.get("/api/v1/meetings?date_from=2026-12-07&date_to=2026-12-08")
    assert two_days.status_code == 200
    assert two_days.json()["total"] == 2

    combined = seeded_client.get("/api/v1/meetings?date_from=2026-12-07&date_to=2026-12-09&q=Investor")
    assert combined.status_code == 200
    assert combined.json()["total"] == 1
    assert combined.json()["items"][0]["title"] == "Investor Update"

    empty_range = seeded_client.get("/api/v1/meetings?date_from=2025-01-01&date_to=2025-01-31")
    assert empty_range.status_code == 200
    assert empty_range.json()["total"] == 0

    invalid_range = seeded_client.get("/api/v1/meetings?date_from=2026-12-10&date_to=2026-12-05")
    assert invalid_range.status_code == 422
