# Fireflies.ai — Full-Stack Meeting Intelligence Platform

A full-stack reconstruction of the Fireflies.ai meeting notes, interactive transcription, and AI workspace platform built with **Next.js 15 (App Router, strict TypeScript)**, **Tailwind CSS**, **TanStack Query v5**, **FastAPI (Python 3.13)**, **SQLAlchemy 2.0**, **Alembic**, and **SQLite with FTS5 full-text search**.

- **Public GitHub Repository:** https://github.com/tanishtakkar/fireflies-ai-reconstruction
- **Local Frontend URL:** http://localhost:3005
- **Local Backend API URL:** http://127.0.0.1:8000/api/v1
- **Local Swagger / OpenAPI Docs:** http://127.0.0.1:8000/docs
- **Cloud Deployment Status:** Deployment configurations (`render.yaml`, `backend/fly.toml`, `backend/Dockerfile`, `frontend/vercel.json`) are prepared; public cloud deployment is pending.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (`15.5.29`), React 19, TypeScript (strict), Tailwind CSS `3.4.19`, Framer Motion, Lucide Icons, TanStack Query v5, `openapi-typescript` |
| **Backend** | Python 3.13, FastAPI (synchronous SQLite routes + async SSE chat streaming), Pydantic v2, SQLAlchemy 2.0, Alembic, OpenAI Python SDK (Groq & OpenAI Responses API compatible), Pytest, HTTPX |
| **Database** | SQLite 3 (`backend/data/fireflies.db`) with one-time WAL initialization, per-connection `foreign_keys=ON`, `busy_timeout=5000`, `synchronous=NORMAL`, and FTS5 virtual tables + triggers (with parameterized `LIKE` fallback) |

---

## Architecture & Folder Structure

The backend follows a clean layered **modular monolith** (`api/v1/` thin routers → `services/` use-case orchestration & transactions → `domain/` invariants & transcript/summary engines → `repositories/` SQLAlchemy queries → `models/` ORM entities strictly separated from `schemas/` Pydantic v2 DTOs). Detailed design specs live in `docs/ARCHITECTURE.md`, `docs/DATABASE_DESIGN.md`, and `docs/API_SPECIFICATION.md`.

```text
ACFRONT_APP/
├── backend/
│   ├── alembic/                 # Explicit schema migrations (0001–0004)
│   ├── app/
│   │   ├── api/v1/              # Thin FastAPI routers (54 REST & SSE endpoints)
│   │   ├── core/                # Config, SQLite init/pragmas, logging, exceptions
│   │   ├── domain/              # Invariants, transcript analytics, extractive summaries
│   │   ├── models/              # SQLAlchemy 2.0 ORM models (19 tables)
│   │   ├── repositories/        # Domain-specific persistence queries
│   │   ├── schemas/             # Pydantic v2 request/response contracts
│   │   ├── search/              # SQLite FTS5 + parameterized LIKE fallback
│   │   ├── services/            # Use-case services & AI providers (Groq / OpenAI)
│   │   └── seed.py              # Idempotent deterministic minimal seed engine
│   ├── tests/                   # 36+ Pytest unit, integration, migration & AI tests
│   └── .env.example             # Backend environment template (no secrets)
├── frontend/
│   ├── public/brand/            # Official brand-mark.webp asset
│   ├── scripts/                 # Contract checker, campaign & onboarding unit tests
│   └── src/
│       ├── app/                 # Next.js App Router (Marketing, Auth, Onboarding, Workspace)
│       ├── components/          # Reusable UI, WorkspaceShell, Meetings 3-column detail, Modals
│       ├── hooks/               # TanStack Query hooks (meetings, chat SSE, dashboard)
│       └── lib/                 # Centralized api-client.ts & OpenAPI generated types
├── docs/                        # Architecture specs, product audit & assignment audit reports
└── README.md
```

---

## Local Installation & Startup

### 1. Backend (FastAPI + SQLite)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (Next.js 15)
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run check:contracts
npm run build
npx next start --port 3005
```

---

## Environment Variables

- **`backend/.env.example`** (backend-only — never commit `backend/.env` or expose keys in `frontend/`):
  - `DATABASE_URL` — SQLite path (default `sqlite:///./data/fireflies.db`)
  - `CORS_ORIGINS` — Comma-separated allowed frontend origins (`http://localhost:3000,http://127.0.0.1:3000,http://localhost:3005,http://127.0.0.1:3005`)
  - `MAX_TRANSCRIPT_UPLOAD_BYTES` — Upload cap (default `5242880` = 5 MB)
  - `AI_PROVIDER` — Active AskFred LLM provider (`groq` default, or `openai`)
  - `GROQ_API_KEY`, `GROQ_BASE_URL` (`https://api.groq.com/openai/v1`), `GROQ_MODEL` (`openai/gpt-oss-120b`)
  - `OPENAI_API_KEY`, `OPENAI_MODEL` (`gpt-4.1-mini`), `OPENAI_TIMEOUT_SECONDS`, `OPENAI_MAX_OUTPUT_TOKENS`, `OPENAI_MAX_HISTORY_MESSAGES`, `OPENAI_MAX_TOOL_ITERATIONS`, `CHAT_RATE_LIMIT_PER_MINUTE`
- **`frontend/.env.example`**:
  - `NEXT_PUBLIC_API_BASE_URL` — FastAPI base URL (`http://127.0.0.1:8000`)

---

## Database Schema, Relationships, Migrations & Seeding

- **Location:** `backend/data/fireflies.db` (excluded from Git).
- **Core Assignment Tables (12 tables):** `meetings`, `participants`, `meeting_participants` (composite PK, `CASCADE`), `transcript_segments` (`FK → meetings CASCADE`, `CHECK(start_ms >= 0 AND end_ms >= start_ms)`), `summaries` (1:1 `UNIQUE meeting_id`, `CASCADE`), `summary_sections` (`sort_order`, `CASCADE`), `action_items` (`FK → meetings CASCADE`, status/priority `CHECK`), `topics`, `meeting_topics`, `workspace_settings`, `meeting_media`, `import_records` (`UNIQUE idempotency_key`).
- **Search & Extended Tables:** 4 FTS5 virtual tables (`meetings_fts`, `transcript_segments_fts`, `summaries_fts`, `action_items_fts`) synced via SQLite triggers, plus `ai_skills`, `voice_agents`, `scheduler_links`, `team_members`, `notifications`, `chat_conversations`, and `chat_messages`.
- **Migrations:** Managed strictly with Alembic (`0001`–`0004`). Verified `upgrade head → downgrade base → upgrade head` on clean SQLite databases.
- **Idempotent Minimal Seeding:** `python -m app.seed` uses deterministic UUIDv5 IDs to seed 3 realistic meetings (5–6 segments and 2–3 linked action items each), 2 AI Skills, 2 Voice Agents, 1 Scheduler Link, 1 Admin Team Member, and 2 Notifications. Re-running creates 0 duplicates and never touches user-created records.

---

## API Overview (54 REST & SSE Endpoints)

- **Health:** `GET /api/v1/health`, `GET /api/v1/ready`
- **Meetings:** `GET/POST /api/v1/meetings` (supports `q`, `participant_id`, `status`, `topic`, `date_from`, `date_to`, `sort`, `page`, `page_size`), `GET/PATCH/DELETE /api/v1/meetings/{id}`
- **Transcripts & Summaries:** `GET/PATCH /api/v1/meetings/{id}/transcript`, `GET/PATCH /api/v1/meetings/{id}/summary`, `POST /api/v1/meetings/{id}/summary/generate`
- **Action Items:** `GET /api/v1/tasks`, `GET/POST /api/v1/meetings/{id}/tasks`, `PATCH/DELETE /api/v1/tasks/{task_id}`
- **Import, Export & Search:** `POST /api/v1/import/transcript` (`.txt`, `.vtt`, `.json` with `Idempotency-Key` + SHA-256), `GET /api/v1/meetings/{id}/export?format=md|txt|vtt|json`, `GET /api/v1/search?q=`
- **Settings & Extensions:** `GET/PATCH /api/v1/settings`, `/api/v1/briefs/daily`, `/api/v1/briefs/meeting-prep`, `/api/v1/analytics/overview`, `/api/v1/ai-skills`, `/api/v1/voice-agents`, `/api/v1/scheduler-links`, `/api/v1/team/members`, `/api/v1/notifications`, `/api/v1/chat/*`

---

## Transcript Formats & Summary Generation

- **Supported Import Formats:** WebVTT (`.vtt` with millisecond timestamps), Plain Text (`.txt` — supports timestamped lines or untimed speaker lines; untimed imports explicitly set `has_source_timestamps=false` and never fabricate playback analytics), and Structured JSON (`.json`).
- **Summary Generation:** Deterministic local extractive summary engine (`local-extractive-demo`) deriving overview, keywords, key points, decisions, and timestamped chapters directly from persisted transcript segments, with inline editing and optimistic concurrency (`expected_version` / HTTP `409`).

---

## Testing & Verification Commands

```powershell
# Backend unit, integration, migration, pragma & AI tests
cd backend
.\.venv\Scripts\python.exe -m pytest -q

# Frontend OpenAPI contract parity, unit tests, typecheck, lint & production build
cd ..\frontend
npm run check:contracts
npm run test:campaigns
node --experimental-strip-types --test scripts/test-onboarding-rewards.ts
npm run typecheck
npm run lint
npm run build
```

---

## Assumptions & Demo Limitations

- **Shared Demonstration Workspace:** Assumes a single default logged-in workspace using synthetic seeded data; do not upload real confidential recordings or transcripts.
- **100% Free-Plan Guarantee:** No credit card, CVC, billing address, or Stripe checkout forms exist anywhere in the application.
- **Simulated Playback & Explicit Demo Boundaries:** Meeting detail uses a synchronized simulated playback clock (real speech-to-text and audio/video transcoding are out of scope). OAuth login, Gmail, Slack, Zoom, Calendar, and Telephony Voice Agents are clearly labeled local demonstrations.
- **AskFred Live LLM:** Optional conversational AI via Groq (`openai/gpt-oss-120b`) or OpenAI requires configuring `GROQ_API_KEY` (or `OPENAI_API_KEY`) in `backend/.env` and restarting FastAPI; when unconfigured, AskFred displays a clear setup notice without silently falling back to search.
