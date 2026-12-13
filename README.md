<!-- ======================== HERO ======================== -->
<p align="center">
  <img src="docs/assets/readme-hero.svg" alt="Fireflies.ai reconstruction — meeting intelligence platform" width="100%" />
</p>

<h1 align="center">Fireflies.ai — Full-Stack Meeting Intelligence Platform</h1>

<p align="center">
  A full-stack reconstruction of the Fireflies.ai meeting notes, interactive transcription, and AI workspace experience.
</p>

<p align="center">
  <a href="https://fireflies-ai-reconstruction.vercel.app/"><img src="https://img.shields.io/badge/LIVE_APP-Open%20Workspace-7045EA?style=for-the-badge&logo=vercel&logoColor=white" alt="Live application" /></a>
  <a href="https://github.com/tanishtakkar/fireflies-ai-reconstruction"><img src="https://img.shields.io/badge/SOURCE-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub repository" /></a>
  <a href="https://fireflies-api-production-52d89f35.up.railway.app/docs"><img src="https://img.shields.io/badge/API-Swagger%20Docs-159D79?style=for-the-badge&logo=fastapi&logoColor=white" alt="API documentation" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?logo=sqlalchemy&logoColor=white" alt="SQLAlchemy 2.0" />
  <img src="https://img.shields.io/badge/SQLite-FTS5-003B57?logo=sqlite&logoColor=white" alt="SQLite FTS5" />
  <img src="https://img.shields.io/badge/i18n-5%20Locales-7045EA" alt="5 locales" />
  <img src="https://img.shields.io/badge/Backend_Tests-63%20Passing-2E8B57" alt="63 backend tests" />
</p>

---

## ✦ About the project

A full-stack reconstruction of the Fireflies.ai meeting notes, interactive transcription, and AI workspace platform built with **Next.js 15 (App Router, strict TypeScript)**, **Tailwind CSS**, **TanStack Query v5**, **FastAPI (Python 3.13)**, **SQLAlchemy 2.0**, **Alembic**, and **SQLite with FTS5 full-text search**.

The application is organized as a layered modular monolith: meeting records, participants, timestamped transcripts, summaries, channels, and action items are persisted through a custom relational schema. The interface follows a dark, Fireflies-inspired workspace design with 5-language `next-intl` localization, server-side session/CSRF security, and an isolated public support chat widget.

> This is an independent educational reconstruction inspired by the publicly observable Fireflies.ai product experience. It is not affiliated with or endorsed by Fireflies.ai.

---

## ✦ Live application & deployment links

| Resource | URL | Status / Purpose |
| :--- | :--- | :--- |
| **Public GitHub repository** | [tanishtakkar/fireflies-ai-reconstruction](https://github.com/tanishtakkar/fireflies-ai-reconstruction) | Source code (`master`) |
| **Live frontend** | [fireflies-ai-reconstruction.vercel.app](https://fireflies-ai-reconstruction.vercel.app/) | Vercel production deployment |
| **Backend API** | [fireflies-api-production-52d89f35.up.railway.app](https://fireflies-api-production-52d89f35.up.railway.app/) | Railway FastAPI deployment |
| **API health** | [`/api/v1/health`](https://fireflies-api-production-52d89f35.up.railway.app/api/v1/health) | Liveness endpoint |
| **API readiness** | [`/api/v1/ready`](https://fireflies-api-production-52d89f35.up.railway.app/api/v1/ready) | Database readiness endpoint |
| **Swagger / OpenAPI docs** | [`/docs`](https://fireflies-api-production-52d89f35.up.railway.app/docs) | Interactive API documentation |
| **OpenAPI JSON** | [`/openapi.json`](https://fireflies-api-production-52d89f35.up.railway.app/openapi.json) | Backend API contract |

The backend uses a **500 MB persistent Railway volume** mounted at `/data` for SQLite data and media storage. The current SQLite deployment is intentionally single-instance; a horizontally scaled deployment would require migrating to PostgreSQL and shared object storage.

---

## ✦ Technology stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (`15.5.29`), React 19, TypeScript (strict), Tailwind CSS `3.4.19`, Framer Motion, Lucide Icons, TanStack Query v5, `next-intl` (5 locales: `en`, `es`, `de`, `fr`, `pt-BR`), `openapi-typescript` |
| **Backend** | Python 3.13, FastAPI (synchronous SQLite routes + async SSE chat streaming), Pydantic v2, SQLAlchemy 2.0, Alembic, OpenAI Python SDK (Groq & OpenAI Responses API compatible), Pytest, HTTPX |
| **Database** | SQLite 3 (`backend/data/fireflies.db`) with one-time WAL initialization, per-connection `foreign_keys=ON`, `busy_timeout=5000`, `synchronous=NORMAL`, and FTS5 virtual tables + triggers (with parameterized `LIKE` fallback) |
| **Hosting** | Vercel (frontend), Railway (FastAPI backend + persistent `/data` volume) |

---

## ✦ System architecture

```mermaid
flowchart LR
  Browser["Next.js 15 App Router<br/>(Vercel / localhost:3005)"] -->|"Same-origin /api/v1/* + Cookies/CSRF"| API["FastAPI Modular Monolith<br/>(Railway / 127.0.0.1:8000)"]
  API --> Services["Application Services & Domain Engines<br/>(Transcripts, Extractive Summary, Security)"]
  Services --> DB[("SQLite 3 + WAL + FTS5<br/>(/data/fireflies.db)")]
  Services -->|"Optional Backend-Only Key"| LLM["Groq / OpenAI Responses API<br/>(AskFred & Isolated Public Support)"]
```

The backend follows a clean layered **modular monolith** (`api/v1/` thin routers → `services/` use-case orchestration & transactions → `domain/` invariants & transcript/summary engines → `repositories/` SQLAlchemy queries → `models/` ORM entities strictly separated from `schemas/` Pydantic v2 DTOs). Detailed design specs live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DATABASE_DESIGN.md`](docs/DATABASE_DESIGN.md), and [`docs/API_SPECIFICATION.md`](docs/API_SPECIFICATION.md).

---

## ✦ Core features & workspace workflows

- **Meetings Library & Persistent Channels (`/meetings`):** Two-area layout with independently scrollable left sidebar (`Search channels`, `My Meetings`, `All Meetings`, `Voice Agent Meetings`, `Uploads`, persistent SQLite `All channels` + `Create Channel` modal) and main area (`Hosted by me | Shared with me` tabs, expandable `Filters` with title/participant search, start/end date-range filter, status, and recency sorting, plus channel membership management).
- **Meeting Detail & Synchronized Playback (`/meetings/[id]`):** Three-column Fireflies interface combining Smart Search & Chapters, speaker-labeled timestamped interactive transcript with in-transcript search highlighting, AI Summary / Key Points / Decisions / editable Notes / Action Items CRUD, and a sticky bottom scrubber with bidirectional seek synchronization.
- **Conversational Voice Agent Builder (`/voice-agents`):** Two-pane builder with `My agents` / `Team agents` (demo) tabs, search, Fred's conversational creation & revision flow (`POST /api/v1/voice-agents/chat`), editable structured draft preview with explicit `Save Agent` confirmation, direct `Configure` drawer, and local `Try Demo Script` simulator.
- **AI Skills Two-Step Creation Wizard & Detail/Setup View (`/ai-skills`):** Split-screen Step 1 (`What Would You Like To Do?`) requiring ≥ 2 persisted meetings to preview grounded notes (`POST /api/v1/ai-skills/preview`), Step 2 (`Configure Skill`) for metadata/trigger/privacy/output preferences, and a two-column **Setup & Preview** modal with `Setup | Send Output To` tabs, persisted trigger preferences, inline edit, and single-meeting preview.
- **Email Assistant Automation & Personalization (`/email-assistant`):** Automation controls (`Auto Draft`, `Auto Label`, and `Rules` CRUD persisted in `workspace_settings.meeting_prefs`), synthetic Demo Inbox preview, `Personalization` tone & persisted meeting follow-up selector, and bottom AI composer (`POST /api/v1/email-assistant/chat`).
- **Scheduler First-Time Setup (`/scheduler`):** Guided first-time onboarding (`Claim Your Booking Link`, `Get Started →` slug/availability wizard, *"Read only, Fireflies asks before it writes anything."* demo policy, availability preview) transitioning automatically to booking-link management once configured.
- **Capture → Add to Live Meeting (`WorkspaceHeader`):** Reference configuration form (`Meeting link` with HTTPS & Google Meet/Zoom/Teams/Webex domain validation, optional title, language selector, `Auto-Join Settings` link, `Start capture`) that honestly reports Coming Soon and offers transcript import rather than fabricating a live bot join.
- **Public Support Chat Widget & Multilingual Support:** Floating Fireflies-style light support widget backed by an isolated zero-tool public endpoint (`/api/v1/public/support/chat`), plus 5-language `next-intl` localization (`English`, `Español`, `Deutsch`, `Français`, `Português (BR)`).

---

## ✦ Database design, migrations & seeded data

- **Location:** `backend/data/fireflies.db` (excluded from Git; hosted SQLite file is stored on the Railway `/data` persistent volume).
- **Core assignment tables (12 tables):** `meetings`, `participants`, `meeting_participants` (composite PK, `CASCADE`), `transcript_segments` (`FK → meetings CASCADE`, `CHECK(start_ms >= 0 AND end_ms >= start_ms)`), `summaries` (1:1 `UNIQUE meeting_id`, `CASCADE`), `summary_sections` (`sort_order`, `CASCADE`), `action_items` (`FK → meetings CASCADE`, status/priority `CHECK`), `topics`, `meeting_topics`, `workspace_settings`, `meeting_media`, `import_records` (`UNIQUE idempotency_key`).
- **Search & extended tables:** 4 FTS5 virtual tables (`fts_meetings`, `fts_transcript_segments`, `fts_summaries`, `fts_action_items`) synced via SQLite triggers, plus `ai_skills`, `voice_agents`, `scheduler_links`, `team_members`, `notifications`, `chat_conversations`, `chat_messages`, `channels`, `meeting_channels` (many-to-many join table with `ON DELETE CASCADE` so deleting a channel preserves meetings), `demo_requests`, `auth_sessions`, `security_audit_logs`, and `consumed_action_proposals` (25 relational tables + 4 FTS5 tables total).
- **Migrations:** Managed strictly with Alembic (`0001`–`0007`, including `0005_channels`, `0006_demo_requests`, and `0007_security_sessions_and_audit`). Verified cleanly on empty SQLite databases with `PRAGMA foreign_key_check` = `0` violations and `PRAGMA integrity_check` = `ok`.
- **Idempotent minimal seeding:** `python -m app.seed` uses deterministic UUIDv5 IDs to seed 3 realistic multi-speaker meetings (5 timestamped segments each / 15 total, 3 summaries with 12 sections, and 7 linked action items), 2 AI Skills, 2 Voice Agents, 1 Scheduler Link, 1 Admin Team Member, and 2 Notifications. Re-running creates 0 duplicates and never touches user-created records.

---

## ✦ Repository structure

```text
ACFRONT_APP/
├── backend/
│   ├── alembic/                 # Explicit schema migrations (0001–0007)
│   ├── app/
│   │   ├── api/v1/              # Thin FastAPI routers (71 REST & SSE endpoints)
│   │   ├── core/                # Config, SQLite init/pragmas, security, i18n, logging, exceptions
│   │   ├── domain/              # Invariants, transcript analytics, extractive summaries
│   │   ├── models/              # SQLAlchemy 2.0 ORM models (25 relational tables + 4 FTS5)
│   │   ├── repositories/        # Domain-specific persistence queries
│   │   ├── schemas/             # Pydantic v2 request/response contracts
│   │   ├── search/              # SQLite FTS5 + parameterized LIKE fallback
│   │   ├── services/            # Use-case services & AI providers (Groq / OpenAI + isolated public support)
│   │   └── seed.py              # Idempotent deterministic minimal seed engine
│   ├── tests/                   # 63 Pytest unit, integration, security, i18n, migration & AI tests
│   └── .env.example             # Backend environment template (no secrets)
├── frontend/
│   ├── public/brand/            # Official brand-mark.webp asset
│   ├── scripts/                 # Contract checker, i18n parity, campaign & onboarding unit tests
│   └── src/
│       ├── app/                 # Next.js App Router (Marketing, Auth, Onboarding, Workspace)
│       ├── components/          # Reusable UI, WorkspaceShell, Meetings 3-column detail, Modals
│       ├── hooks/               # TanStack Query hooks (meetings, chat SSE, dashboard)
│       ├── i18n/                # next-intl config, dynamic loader & 5 locale dictionaries
│       └── lib/                 # Centralized api-client.ts & OpenAPI generated types
├── docs/                        # Architecture specs, assets, security, i18n & final audit reports
└── README.md
```

---

## ✦ Local installation & startup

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

The local backend API is available at `http://127.0.0.1:8000/api/v1`, with Swagger UI at `http://127.0.0.1:8000/docs`.

### 2. Frontend (Next.js 15)

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run check:contracts
npm run build
npx next start --port 3005
```

The local production frontend is available at `http://localhost:3005`. The Next.js development script (`npm run dev`) runs on port `3000`.

---

## ✦ Environment variables

- **`backend/.env.example`** (backend-only — never commit `backend/.env` or expose keys in `frontend/`):
  - `DATABASE_URL` — SQLite path (default `sqlite:///./data/fireflies.db`; use `sqlite:////data/fireflies.db` for the hosted persistent volume).
  - `CORS_ORIGINS` — Comma-separated allowed frontend origins (`http://localhost:3000,http://127.0.0.1:3000,http://localhost:3005,http://127.0.0.1:3005`).
  - `MAX_TRANSCRIPT_UPLOAD_BYTES` / `MAX_MEDIA_UPLOAD_BYTES` — Upload caps (defaults: `5242880` = 5 MB, `52428800` = 50 MB).
  - `AI_PROVIDER` — Active AskFred LLM provider (`groq` default, or `openai`).
  - `GROQ_API_KEY`, `GROQ_BASE_URL` (`https://api.groq.com/openai/v1`), `GROQ_MODEL` (`openai/gpt-oss-120b`).
  - `OPENAI_API_KEY`, `OPENAI_MODEL` (`gpt-4.1-mini`), `OPENAI_TIMEOUT_SECONDS`, `OPENAI_MAX_OUTPUT_TOKENS`, `OPENAI_MAX_HISTORY_MESSAGES`, `OPENAI_MAX_TOOL_ITERATIONS`, `CHAT_RATE_LIMIT_PER_MINUTE`.
  - `AUTH_MODE` (`demo`), `COOKIE_SECURE` (`false` locally, `true` in HTTPS production), `SESSION_TTL_SECONDS`, `SESSION_IDLE_TIMEOUT_SECONDS`, `AUTH_RATE_LIMIT_PER_MINUTE`, `DEMO_REQUEST_RATE_LIMIT_PER_MINUTE`.
- **`frontend/.env.example`**:
  - `NEXT_PUBLIC_API_BASE_URL` — FastAPI base URL (default `http://localhost:8000`; leave empty when routing via Next.js `/api/v1/:path*` rewrite).

---

## ✦ API overview (71 REST & SSE endpoints)

- **Health & Auth:** `GET /api/v1/health`, `GET /api/v1/ready`, `POST /api/v1/auth/demo-login`, `GET /api/v1/auth/session`, `POST /api/v1/auth/logout`.
- **Meetings:** `GET/POST /api/v1/meetings` (supports `q`, `participant_id`, `status`, `topic`, `date_from`, `date_to`, `sort`, `page`, `page_size`), `GET/PATCH/DELETE /api/v1/meetings/{id}`.
- **Persistent Channels & Membership:** `GET/POST /api/v1/channels` (supports `?q=`), `GET/PATCH/DELETE /api/v1/channels/{id}`, `POST/DELETE /api/v1/channels/{id}/meetings/{meeting_id}`.
- **Transcripts & Summaries:** `GET/PATCH /api/v1/meetings/{id}/transcript`, `GET/PATCH /api/v1/meetings/{id}/summary`, `POST /api/v1/meetings/{id}/summary/generate`.
- **Action Items:** `GET /api/v1/tasks`, `GET/POST /api/v1/meetings/{id}/tasks`, `PATCH/DELETE /api/v1/tasks/{task_id}`.
- **Import, Export & Search:** `POST /api/v1/import/transcript` (`.txt`, `.vtt`, `.json` with `Idempotency-Key` + SHA-256), `GET /api/v1/meetings/{id}/export?format=md|txt|vtt|json`, `GET /api/v1/search?q=`.
- **AskFred & AI Assistants:** `GET /api/v1/chat/status`, `GET/POST /api/v1/chat/conversations` (supports `?q=` title + message search), `GET/PATCH/DELETE /api/v1/chat/conversations/{id}`, `POST /api/v1/chat/conversations/{id}/messages/stream` (SSE with optional `skill_id`, `context_meeting_ids`, `memory_enabled`, `locale`), `POST /api/v1/chat/conversations/{id}/actions/confirm`, `POST /api/v1/ai-skills/preview`, `POST /api/v1/voice-agents/chat`, `POST /api/v1/email-assistant/chat`, `GET /api/v1/public/support/status`, `POST /api/v1/public/support/chat`.
- **Settings & Extensions:** `GET/PATCH /api/v1/settings`, `/api/v1/briefs/daily`, `/api/v1/briefs/meeting-prep`, `/api/v1/analytics/overview`, `/api/v1/ai-skills`, `/api/v1/voice-agents`, `/api/v1/scheduler-links`, `/api/v1/team/members`, `/api/v1/notifications`.

---

## ✦ Transcript formats & summary generation

- **Supported import formats:** WebVTT (`.vtt` with millisecond timestamps), Plain Text (`.txt` — supports timestamped lines or untimed speaker lines; untimed imports explicitly set `has_source_timestamps=false` and never fabricate playback analytics), and Structured JSON (`.json`).
- **Summary generation:** Deterministic local extractive summary engine (`local-extractive-demo`) deriving overview, keywords, key points, decisions, and timestamped chapters directly from persisted transcript segments, with inline editing and optimistic concurrency (`expected_version` / HTTP `409`).

---

## ✦ Testing & verification commands

```powershell
# Backend unit, integration, security, i18n, migration, pragma & AI tests
cd backend
.\.venv\Scripts\python.exe -m pytest -q

# Frontend OpenAPI contract parity, i18n parity, unit tests, typecheck, lint & production build
cd ..\frontend
node scripts/check-i18n.mjs
npm run check:contracts
npm run test:campaigns
node --experimental-strip-types --test scripts/test-onboarding-rewards.ts
npm run typecheck
npm run lint
npm run build
```

The latest repository verification records **63/63 backend Pytest tests passing**, `179/179` i18n key parity across all 5 locales, and passing TypeScript, ESLint, OpenAPI contract, production-build, and Playwright E2E checks.

---

## ✦ Engineering decisions & assumptions

- **Server-side session & history protection:** Protected workspace routes verify `HttpOnly` server sessions in Next.js middleware (redirecting unauthenticated requests to `/` with `Cache-Control: private, no-store`), paired with a client `pageshow` BFCache restoration guard and async server-awaited logout.
- **Shared demonstration workspace:** Assumes a single default demonstration workspace using synthetic seeded data; do not upload real confidential recordings or transcripts.
- **Application payment boundary:** No credit card, CVC, billing address, or Stripe checkout forms exist anywhere in the application UI.
- **Simulated playback & explicit demo boundaries:** Meeting detail uses a synchronized simulated playback clock (real speech-to-text, live meeting bots, and audio/video transcoding are out of scope). OAuth login, Gmail (synthetic demo inbox — no external emails sent), Slack, Zoom, Google/Microsoft Calendar writes, single-user `Shared with me` / `Make Private` flags, and PSTN Telephony Voice Agents are clearly labeled local demonstrations.
- **AskFred live LLM:** Optional conversational AI via Groq (`openai/gpt-oss-120b`) or OpenAI requires configuring `GROQ_API_KEY` (or `OPENAI_API_KEY`) in `backend/.env` and restarting FastAPI; when unconfigured, AskFred displays a clear setup notice without silently falling back to search.

---

<p align="center">
  <sub>Designed and engineered as a full-stack software engineering project.</sub><br/>
  <sub>Names and trademarks belong to their respective owners.</sub>
</p>
