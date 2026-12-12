from __future__ import annotations

from fastapi.testclient import TestClient


def test_meeting_crud_and_optimistic_concurrency(test_client: TestClient) -> None:
    # Create
    create_resp = test_client.post(
        "/api/v1/meetings",
        json={
            "title": "Architecture Hardening Review",
            "description": "Reviewing SQLite WAL and FTS5 triggers",
            "platform": "zoom",
            "duration_ms": 1800000,
            "participants": [
                {"display_name": "Elena Rostova", "email": "elena@acme.demo", "role": "host"},
                {"display_name": "Marcus Vance", "email": "marcus@acme.demo", "role": "attendee"},
            ],
            "topics": ["Architecture", "Backend"],
        },
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    meeting_id = created["id"]
    assert created["version"] == 1
    assert len(created["participants"]) == 2
    assert len(created["topics"]) == 2

    # List & Filter
    list_resp = test_client.get("/api/v1/meetings?q=Hardening&topic=backend&sort=title_asc")
    assert list_resp.status_code == 200
    assert list_resp.json()["total"] == 1

    # Patch with valid version
    patch_resp = test_client.patch(
        f"/api/v1/meetings/{meeting_id}",
        json={"expected_version": 1, "title": "Architecture Hardening Review v2"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["version"] == 2

    # Stale version -> 409 Conflict
    stale_resp = test_client.patch(
        f"/api/v1/meetings/{meeting_id}",
        json={"expected_version": 1, "title": "Stale Overwrite"},
    )
    assert stale_resp.status_code == 409
    assert stale_resp.json()["error"]["code"] == "CONFLICT"

    # Delete -> 204, then 404
    del_resp = test_client.delete(f"/api/v1/meetings/{meeting_id}")
    assert del_resp.status_code == 204
    assert test_client.get(f"/api/v1/meetings/{meeting_id}").status_code == 404


def test_import_idempotency_transcript_edit_summary_tasks_search_and_export(
    test_client: TestClient,
) -> None:
    vtt_payload = (
        "WEBVTT\n\n"
        "00:00:00.000 --> 00:00:06.000\n"
        "<v Alice>We agreed to deploy the payment-free workspace on Friday.</v>\n\n"
        "00:00:06.000 --> 00:00:12.000\n"
        "<v Bob>I will finalize the Alembic migration checklist by Thursday.</v>\n"
    )
    headers = {"Idempotency-Key": "import-key-001"}

    # First import -> 201
    imp1 = test_client.post(
        "/api/v1/import/transcript",
        headers=headers,
        files={"file": ("release_sync.vtt", vtt_payload.encode("utf-8"), "text/vtt")},
        data={"title": "Release Sync VTT", "format": "vtt"},
    )
    assert imp1.status_code == 201
    imp1_data = imp1.json()
    meeting_id = imp1_data["meeting_id"]
    assert imp1_data["segment_count"] == 2
    assert imp1_data["idempotent_replay"] is False

    # Same Idempotency-Key + same payload -> 200 replay, same meeting_id
    imp2 = test_client.post(
        "/api/v1/import/transcript",
        headers=headers,
        files={"file": ("release_sync.vtt", vtt_payload.encode("utf-8"), "text/vtt")},
        data={"title": "Release Sync VTT", "format": "vtt"},
    )
    assert imp2.status_code == 200
    assert imp2.json()["meeting_id"] == meeting_id
    assert imp2.json()["idempotent_replay"] is True

    # Same Idempotency-Key + DIFFERENT payload -> 409 Conflict
    imp_conflict = test_client.post(
        "/api/v1/import/transcript",
        headers=headers,
        files={"file": ("other.vtt", (vtt_payload + "\n").encode("utf-8"), "text/vtt")},
        data={"title": "Other", "format": "vtt"},
    )
    assert imp_conflict.status_code == 409
    assert imp_conflict.json()["error"]["code"] == "CONFLICT"

    # Fetch transcript & batch edit
    tr_resp = test_client.get(f"/api/v1/meetings/{meeting_id}/transcript")
    assert tr_resp.status_code == 200
    first_seg = tr_resp.json()["segments"][0]

    edit_resp = test_client.patch(
        f"/api/v1/meetings/{meeting_id}/transcript",
        json={
            "segments": [
                {
                    "id": first_seg["id"],
                    "expected_version": first_seg["version"],
                    "speaker_label": "Alice Chen",
                    "text": "We agreed to deploy NebulaRelease99 on Friday.",
                }
            ]
        },
    )
    assert edit_resp.status_code == 200
    assert edit_resp.json()["segments"][0]["is_edited"] is True
    assert edit_resp.json()["segments"][0]["version"] == 2

    # Global FTS5 search finds newly edited transcript term
    search_resp = test_client.get("/api/v1/search?q=NebulaRelease99")
    assert search_resp.status_code == 200
    assert search_resp.json()["engine"] == "fts5"
    assert search_resp.json()["total"] == 1
    assert search_resp.json()["hits"][0]["meeting_id"] == meeting_id

    # Summary GET, Generate, PATCH
    sum_resp = test_client.get(f"/api/v1/meetings/{meeting_id}/summary")
    assert sum_resp.status_code == 200
    assert sum_resp.json()["model_label"] == "local-extractive-demo"

    gen_resp = test_client.post(f"/api/v1/meetings/{meeting_id}/summary/generate")
    assert gen_resp.status_code == 200
    sum_ver = gen_resp.json()["version"]

    sum_patch = test_client.patch(
        f"/api/v1/meetings/{meeting_id}/summary",
        json={"expected_version": sum_ver, "overview": "Edited executive overview."},
    )
    assert sum_patch.status_code == 200
    assert sum_patch.json()["overview"] == "Edited executive overview."

    # Tasks CRUD
    t_create = test_client.post(
        f"/api/v1/meetings/{meeting_id}/tasks",
        json={
            "title": "Verify Alembic checklist",
            "assignee_name": "Bob",
            "priority": "high",
            "source_timestamp_ms": 6000,
        },
    )
    assert t_create.status_code == 201
    task_id = t_create.json()["id"]

    t_patch = test_client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"expected_version": 1, "status": "completed"},
    )
    assert t_patch.status_code == 200
    assert t_patch.json()["status"] == "completed"

    all_tasks = test_client.get("/api/v1/tasks?status=completed")
    assert all_tasks.status_code == 200
    assert any(t["id"] == task_id for t in all_tasks.json())

    assert test_client.delete(f"/api/v1/tasks/{task_id}").status_code == 204

    # Exports (MD, TXT, VTT, JSON)
    for fmt in ("md", "txt", "vtt", "json"):
        exp = test_client.get(f"/api/v1/meetings/{meeting_id}/export?format={fmt}")
        assert exp.status_code == 200
        assert "attachment;" in exp.headers["content-disposition"]


def test_plain_text_import_forbids_fabricated_vtt_export_and_oversized_rejected(
    test_client: TestClient,
) -> None:
    plain_resp = test_client.post(
        "/api/v1/import/transcript",
        data={
            "title": "Plain Notes",
            "format": "txt",
            "raw_content": "Alex: No timestamps here.\nSam: Confirmed plain text.",
        },
    )
    assert plain_resp.status_code == 201
    plain_id = plain_resp.json()["meeting_id"]
    assert plain_resp.json()["has_source_timestamps"] is False

    # Analytics unavailable on plain text
    detail = test_client.get(f"/api/v1/meetings/{plain_id}").json()
    assert detail["analytics"]["analytics_available"] is False

    # VTT export refuses to fabricate timestamps -> 422
    vtt_exp = test_client.get(f"/api/v1/meetings/{plain_id}/export?format=vtt")
    assert vtt_exp.status_code == 422
    assert vtt_exp.json()["error"]["code"] == "VALIDATION_ERROR"

    # Malformed VTT -> 422
    bad_vtt = test_client.post(
        "/api/v1/import/transcript",
        data={"title": "Bad VTT", "format": "vtt", "raw_content": "INVALID HEADER"},
    )
    assert bad_vtt.status_code == 422

    # Oversized > 5 MB -> 413
    oversized = b"A" * (5 * 1024 * 1024 + 10)
    big_resp = test_client.post(
        "/api/v1/import/transcript",
        files={"file": ("huge.txt", oversized, "text/plain")},
        data={"title": "Too Big", "format": "txt"},
    )
    assert big_resp.status_code == 413
    assert big_resp.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_settings_persistence_and_free_plan_guarantee(test_client: TestClient) -> None:
    s1 = test_client.get("/api/v1/settings")
    assert s1.status_code == 200
    data = s1.json()
    assert data["plan_tier"] == "free"
    assert data["version"] == 1

    s2 = test_client.patch(
        "/api/v1/settings",
        json={
            "expected_version": 1,
            "role": "Engineering",
            "job_title": "Staff Engineer",
            "onboarding_step": 5,
            "onboarding_completed": True,
            "connected_integrations": ["gmail", "slack"],
        },
    )
    assert s2.status_code == 200
    assert s2.json()["plan_tier"] == "free"
    assert s2.json()["role"] == "Engineering"
    assert s2.json()["version"] == 2

    # Stale settings update -> 409
    s_stale = test_client.patch(
        "/api/v1/settings",
        json={"expected_version": 1, "role": "Sales"},
    )
    assert s_stale.status_code == 409
