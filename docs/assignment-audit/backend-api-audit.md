# Backend & REST API Audit

> **Framework:** FastAPI (Python 3.13), Pydantic v2, SQLAlchemy 2.0 (synchronous sessions/handlers for SQLite), Alembic
> **Live OpenAPI Schema:** Extracted from `http://127.0.0.1:8000/openapi.json` — **54 documented endpoints** across 14 domain routers.
> **Automated Test Suite:** **36/36 `pytest` PASS** (`4.50s`) + OpenAPI TypeScript contract check (`npm run check:contracts`) **PASS**.

---

## 1. Endpoint Inventory by Domain (54 Endpoints)

| Domain / Prefix | Methods & Routes | Service / Tables | Coverage |
| :--- | :--- | :--- | :--- |
| **Health & Readiness** | `GET /api/v1/health`, `GET /api/v1/ready` | Direct SQLite `SELECT 1` + pragma verification | `pytest` PASS |
| **Meetings CRUD** | `GET/POST /api/v1/meetings`, `GET/PATCH/DELETE /api/v1/meetings/{id}` | `MeetingService` / `meetings`, `participants`, `topics` | `pytest` + Chrome E2E PASS |
| **Transcripts** | `GET/PATCH /api/v1/meetings/{id}/transcript` | `TranscriptService` / `transcript_segments` (optimistic `version`) | `pytest` + Chrome E2E PASS |
| **Summaries** | `GET/PATCH /api/v1/meetings/{id}/summary`, `POST /api/v1/meetings/{id}/summary/generate` | `SummaryService` / `summaries`, `summary_sections` | `pytest` + Chrome E2E PASS |
| **Action Items / Tasks** | `GET /api/v1/tasks`, `GET/POST /api/v1/meetings/{id}/tasks`, `PATCH/DELETE /api/v1/tasks/{task_id}` | `TaskService` / `action_items` | `pytest` + Chrome E2E PASS |
| **Imports & Exports** | `POST /api/v1/import/transcript`, `GET /api/v1/meetings/{id}/export?format=md\|txt\|vtt\|json` | `ImportService`, `ExportService` / `import_records` + meeting graph | `pytest` + Chrome E2E PASS |
| **Global Search** | `GET /api/v1/search?q=&scope=` | `SearchService` / FTS5 virtual tables + parameterized `LIKE` fallback | `pytest` + Chrome E2E PASS |
| **Workspace Settings** | `GET/PATCH /api/v1/settings` | `SettingsService` / `workspace_settings` (`version`) | `pytest` + Chrome E2E PASS |
| **AskFred Conversational AI** | `GET /api/v1/chat/status`, `GET/POST /api/v1/chat/conversations`, `GET/PATCH/DELETE /api/v1/chat/conversations/{id}`, `POST .../messages/stream` (SSE), `POST .../actions/confirm` | `ConversationService`, `GroqResponsesProvider` / `OpenAIResponsesProvider`, `ToolExecutor` (12 tools) / `chat_conversations`, `chat_messages` | `pytest` (mocked) PASS; live Groq pending key + restart |
| **Briefs & Analytics** | `GET /api/v1/briefs/daily`, `GET /api/v1/briefs/meeting-prep`, `GET /api/v1/analytics/overview` | Computed from persisted SQLite meetings/summaries/tasks/segments | `pytest` + Playwright PASS |
| **AI Skills** | `GET/POST /api/v1/ai-skills`, `PATCH/DELETE /api/v1/ai-skills/{id}`, `POST /api/v1/ai-skills/{id}/run` | `ai_skills` | `pytest` + Playwright PASS |
| **Voice Agents** | `GET/POST /api/v1/voice-agents`, `PATCH/DELETE /api/v1/voice-agents/{id}` | `voice_agents` | `pytest` + Playwright PASS |
| **Scheduler Links** | `GET/POST /api/v1/scheduler-links`, `PATCH/DELETE /api/v1/scheduler-links/{id}` | `scheduler_links` | `pytest` + Playwright PASS |
| **Team & Notifications** | `GET/POST /api/v1/team/members`, `PATCH/DELETE /api/v1/team/members/{id}`, `GET /api/v1/notifications`, `POST /api/v1/notifications/read-all`, `PATCH/DELETE /api/v1/notifications/{id}` | `team_members`, `notifications` | `pytest` + Playwright PASS |

---

## 2. Security, Validation & API Hygiene

- **SQL Injection Protection:** All queries use SQLAlchemy 2.0 parameterized ORM / `text(...).bindparams(...)`; FTS5 query strings are sanitized with parameterized `LIKE` fallback.
- **Upload Validation:** Enforces `MAX_TRANSCRIPT_UPLOAD_BYTES` (5 MB), format validation (`txt`, `vtt`, `json`), SHA-256 checksum + `Idempotency-Key` deduplication (returning `409 Conflict` on key reuse with mismatched payload), and atomic rollback on malformed input.
- **Optimistic Concurrency:** `PATCH` endpoints for meetings, transcripts, summaries, tasks, and settings verify `expected_version` and return HTTP `409 Conflict` on stale updates rather than silently overwriting changes.
- **CORS:** Explicit allowlist (`CORS_ORIGINS`) in `backend/.env` and `config.py` (`localhost:3000`, `127.0.0.1:3000`, `localhost:3005`, `127.0.0.1:3005`), no wildcard `*` with credentials.
- **Secret Separation:** `GROQ_API_KEY` and `OPENAI_API_KEY` exist exclusively in backend settings (`backend/.env`, gitignored). Zero API keys exist in `frontend/`, `NEXT_PUBLIC_*`, API responses, or logs.
- **Error Handling:** Centralized domain exception handlers (`NotFoundError` → 404, `ConflictError` → 409, `ValidationDomainError` → 422, `PayloadTooLargeError` → 413) never leak internal stack traces.

---

## 3. Architecture & Interview Explainability

- **Clean Layered Modular Monolith:** `api/v1/` (thin HTTP routers) → `services/` (use-case orchestration & transactions) → `domain/` (invariants & transcript/summary rules) → `repositories/` (meaningful SQLAlchemy queries) → `models/` (SQLAlchemy 2.0 ORM, strictly separated from `schemas/` Pydantic v2 DTOs).
- **Zero Circular Imports** and **Zero Unnecessary Infrastructure** (no Redis/Kafka/Celery/microservices).
- **Interview Readiness:** Highly explainable — every architectural decision (sync SQLAlchemy for SQLite, one-time WAL init, FTS5 triggers + LIKE fallback, optimistic concurrency, OpenAPI-generated frontend types, idempotent imports, provider protocol for Groq/OpenAI) is clean and documented in `docs/`.
