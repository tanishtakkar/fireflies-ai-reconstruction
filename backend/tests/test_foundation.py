from __future__ import annotations

from fastapi.testclient import TestClient


def test_health_endpoint_returns_ok_and_request_id(test_client: TestClient) -> None:
    response = test_client.get("/api/v1/health")
    assert response.status_code == 200
    assert "X-Request-ID" in response.headers
    assert response.headers["X-Request-ID"].startswith("req_")

    body = response.json()
    assert body["status"] == "ok"
    assert body["environment"] == "test"
    assert "timestamp_utc" in body


def test_request_id_passthrough(test_client: TestClient) -> None:
    custom_id = "req_custom_trace_001"
    response = test_client.get("/api/v1/health", headers={"X-Request-ID": custom_id})
    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == custom_id


def test_readiness_endpoint_and_sqlite_pragmas(test_client: TestClient) -> None:
    response = test_client.get("/api/v1/ready")
    assert response.status_code == 200

    body = response.json()
    assert body["status"] == "ready"
    assert body["database_ok"] is True
    assert body["fts5_available"] is True

    pragmas = body["pragmas"]
    assert pragmas["journal_mode"] == "wal"
    assert pragmas["foreign_keys"] == 1
    assert pragmas["busy_timeout"] == 5000
    assert pragmas["synchronous"] == 1  # NORMAL


def test_404_uses_standardized_error_envelope(test_client: TestClient) -> None:
    response = test_client.get("/api/v1/nonexistent-route")
    assert response.status_code == 404
    assert "X-Request-ID" in response.headers

    body = response.json()
    assert "error" in body
    assert body["error"]["code"] == "NOT_FOUND"
    assert body["error"]["request_id"] == response.headers["X-Request-ID"]
