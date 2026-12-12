# API Specification (`/api/v1`)

## 1. Conventions

- **Base Prefix:** `/api/v1`
- **Content Type:** `application/json` (except `multipart/form-data` for file import/upload and file download responses on `/export`).
- **Correlation Header:** Every request accepts or generates `X-Request-ID`, echoed in response headers and error envelopes.
- **Contract Generation:** FastAPI's OpenAPI 3.1 schema (`backend/openapi.json`) is the single source of truth. Frontend types are generated into `frontend/src/lib/api-types.generated.ts` using `openapi-typescript` and validated via `npm run check:contracts`.

## 2. Standardized Error Envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "field": "body.start_ms", "issue": "Input should be greater than or equal to 0" }],
    "request_id": "req_a1b2c3d4e5f6"
  }
}
```

| HTTP Status | Error Code | Meaning |
| :---: | :--- | :--- |
| `400` | `BAD_REQUEST` | Malformed request syntax or invalid parameter combination |
| `404` | `NOT_FOUND` | Requested entity does not exist |
| `409` | `CONFLICT` | Optimistic concurrency version mismatch (`expected_version`) |
| `413` | `PAYLOAD_TOO_LARGE` | File exceeds max size (5 MB transcript / 50 MB optional media) |
| `415` | `UNSUPPORTED_FORMAT` | Unsupported file format or MIME type |
| `422` | `VALIDATION_ERROR` | Pydantic schema or domain invariant failure |
| `500` | `INTERNAL_ERROR` | Unexpected server error (sanitized, logged with `request_id`) |
| `503` | `SERVICE_UNAVAILABLE` | Readiness probe failed (DB or storage unavailable) |

## 3. Endpoint Inventory

### Health & Readiness (Implemented in Phase 1)
- `GET /api/v1/health` — Liveness probe (`status`, `service`, `version`, `timestamp_utc`).
- `GET /api/v1/ready` — Readiness probe (`status`, `database_ok`, `sqlite_version`, `fts5_available`, `pragmas`).

### Domain Endpoints (Implemented in Phase 4)
- **Meetings:** `GET /api/v1/meetings`, `POST /api/v1/meetings`, `GET /api/v1/meetings/{id}`, `PATCH /api/v1/meetings/{id}`, `DELETE /api/v1/meetings/{id}`
- **Transcripts:** `GET /api/v1/meetings/{id}/transcript`, `PATCH /api/v1/meetings/{id}/transcript`
- **Summaries:** `GET /api/v1/meetings/{id}/summary`, `POST /api/v1/meetings/{id}/summary/generate`, `PATCH /api/v1/meetings/{id}/summary`
- **Action Items:** `GET /api/v1/tasks`, `GET /api/v1/meetings/{id}/tasks`, `POST /api/v1/meetings/{id}/tasks`, `PATCH /api/v1/tasks/{task_id}`, `DELETE /api/v1/tasks/{task_id}`
- **Search:** `GET /api/v1/search?q=&scope=&limit=`
- **Imports:** `POST /api/v1/import/transcript` (supports `Idempotency-Key` header; `201` created, `200` idempotent replay)
- **Exports:** `GET /api/v1/meetings/{id}/export?format=md|txt|vtt|json`
- **Settings:** `GET /api/v1/settings`, `PATCH /api/v1/settings`
- **Optional Media (Post-Core):** `POST /api/v1/meetings/{id}/media`, `GET /api/v1/media/{media_id}`
