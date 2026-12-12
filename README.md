# Fireflies.ai — Full-Stack Product Reconstruction

A full-stack, modular monolithic reconstruction of the **Fireflies.ai** meeting assistant and conversation intelligence platform. Built as a production-minded SaaS engineering project with strict separation of concerns, OpenAPI-generated frontend contracts, relational SQLite persistence with FTS5 full-text search, and visual fidelity to the 2026 dark Fireflies workspace.

> **Public Demo Safety Notice:** This application operates as a **shared demonstration workspace populated with synthetic seed data**. Demo OAuth (`Google`/`Microsoft`/`Apple`), SSO, AskFred local search responses, `Heuristic (Local)` sentiment, and Connectors (`Gmail`, `Slack`, `Zoom`, etc.) are explicitly local demonstrations. **Do not upload real confidential, personal, or sensitive meeting recordings or transcripts.**

---

## 1. Product Overview

- **Marketing Website (`/`):** Announcement bar, light sticky nav with dropdowns, dark hero, integrations showcase wall, Fireflies Apps showcase, emerald-glow security section, testimonials, 2-column 11-question FAQ, `"Work, Handled."` CTA, and 5-column dark footer.
- **Authentication (`/auth/login`, `/auth/signup`):** Split-screen local demo sign-in (Google, Microsoft, Apple, SSO modal) with persisted session.
- **5-Step Dynamic Onboarding (`/onboarding`):** 3×3 9-feature selector (including `Fireflies Fly`) with 9 independent animated right-side contextual previews, meeting preferences, 12-role -> inline job-title selector, **Free-Forever Trial Intro** (zero credit card/CVC/Stripe forms; both top-right `×` and `"Continue with Free Plan"` open the free dashboard), and Gmail/Slack demo tool connection step.
- **2026 Dark Workspace Shell & Dashboard (`/dashboard`, `/integrations`, `/settings`):** 46px icon rail, collapsible 220px sidebar, dismissible top promo & bottom Personal Assistant banners, `AskFred` composer grounded in live SQLite search, 4 exact quick-action cards, `Get started · X/7` checklist pill, and 9 contextual Demo Connector screens.
- **Meeting Intelligence Workspace (`/meetings`, `/meetings/import`, `/meetings/[id]`, `/tasks`):** Channel-filtered Meetings Library, atomic & idempotent `TXT`/`VTT`/`JSON` transcript importer, 3-column dark Meeting Detail (Smart Search & Speaker Analytics, Editable AI Summary & Chapters, Interactive Editable Transcript + pink synchronized virtual playback bar), Global Task Manager, `Cmd/Ctrl+K` FTS5 global search, and `MD`/`TXT`/`VTT`/`JSON` exports.

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, strict TypeScript (`strict: true`), Tailwind CSS v3.4, Framer Motion, Lucide Icons, TanStack Query v5, `openapi-typescript` |
| **Backend** | Python 3.13, FastAPI (synchronous `def` routes), Pydantic v2, SQLAlchemy 2.0 (synchronous sessions), Alembic, Pytest, HTTPX |
| **Database** | SQLite 3.45+ (controlled one-time `WAL` mode, per-connection `foreign_keys=ON`, `busy_timeout=5000`, `synchronous=NORMAL`, FTS5 virtual tables + triggers + parameterized `LIKE` fallback) |

---

## 3. Architecture Overview

Modular monolith with strict unidirectional dependency flow:

```text
Next.js UI + TanStack Query (OpenAPI-generated types)
  └─► FastAPI /api/v1 Thin Routers + Middleware (X-Request-ID, CORS, JSON Error Envelope)
        └─► 8 Application Services (Atomic Transactions, Optimistic Concurrency 409, Idempotency-Key)
              ├─► Pure Domain Layer (Invariants, Overlapping Timeline Lookup, WPM/Talk-Time, Extractive Summary)
              ├─► 7 Domain Repositories + SQLite FTS5 / LIKE Search Engine
              └─► TXT / VTT / JSON Parsers & MD / TXT / VTT / JSON Exporters
```

Full system design documentation is maintained under `docs/`:
`ARCHITECTURE.md`, `BACKEND_DESIGN.md`, `DATABASE_DESIGN.md`, `API_SPECIFICATION.md`, `FRONTEND_DESIGN.md`, `DATA_FLOWS.md`, `SECURITY.md`, `DECISIONS.md`, `TEST_STRATEGY.md`, and `SCREENSHOT_MATRIX.md`.

---

## 4. Repository Structure

```text
.
├── backend/
│   ├── alembic/versions/   # 0001_initial_schema.py (12 tables) + 0002_fts5_search_indexes.py
│   ├── app/                # api/v1, core, domain, middleware, models, parsers, repositories, schemas, search, services, seed.py
│   ├── tests/              # unit/, integration/, api/, test_foundation.py
│   ├── Dockerfile          # Single-worker persistent SQLite container
│   ├── entrypoint.sh       # Migrations + idempotent seed + uvicorn --workers 1
│   ├── fly.toml            # Fly.io persistent volume deployment config
│   └── openapi.json        # Exported OpenAPI 3.1 contract
├── frontend/
│   ├── scripts/            # check-contracts.mjs (OpenAPI drift detection)
│   ├── src/                # app/, components/, hooks/, lib/
│   └── vercel.json         # Vercel deployment config
├── docs/                   # 10 System Design & Architecture documents
├── REFERENCE IMAGES/       # Read-only Fireflies visual reference assets (39 images)
├── render.yaml             # Render Blueprint (single instance + /data Persistent Disk)
├── RELEASE_NOTES.md
└── .env.example
```

---

## 5. Prerequisites

- **Node.js** `22.x` & **npm** `11.x`
- **Python** `3.13.x` with SQLite `ENABLE_FTS5` (bundled with standard Python 3.13)
- **Git**

---

## 6. Environment Variables

Copy templates before running locally (never commit `.env` files):

- Root reference: `.env.example`
- Backend: `backend/.env.example` -> `backend/.env`
  - `DATABASE_URL` (local: `sqlite:///./data/fireflies.db`; production: `sqlite:////data/fireflies.db`)
  - `CORS_ORIGINS` (comma-separated exact frontend origins)
  - `MAX_TRANSCRIPT_UPLOAD_BYTES` (default `5242880` = 5 MB)
  - `LOG_LEVEL` (`INFO`)
- Frontend: `frontend/.env.example` -> `frontend/.env.local`
  - `NEXT_PUBLIC_API_BASE_URL` (local: `http://127.0.0.1:8000`; production: deployed backend URL)

---

## 7. Local Installation & Startup

### Backend Setup, Migration & Seed

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env

# Run Alembic migrations (12 tables + 4 FTS5 virtual tables + 12 triggers)
.\.venv\Scripts\python.exe -m alembic upgrade head

# Run idempotent seed (8 realistic meetings, 128 segments, 21 tasks — safe to run repeatedly)
.\.venv\Scripts\python.exe -m app.seed

# Start FastAPI backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend Setup & Startup

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

*(If port `3000` is occupied, run `npx next dev --port 3005` — `localhost:3005` is pre-included in dev `CORS_ORIGINS`.)*

---

## 8. Supported Transcript Formats & API Docs

- **Imports (`POST /api/v1/import/transcript`, max 5 MB, UTF-8, `Idempotency-Key` supported):**
  - **WebVTT (`.vtt`):** Parses `<v Speaker>` and `Speaker:` cues with millisecond timestamps.
  - **Plain Text (`.txt`):** Supports timed `[MM:SS] Speaker: text` lines or untimed `Speaker: text` lines (`has_source_timestamps = false`—never fabricates timing).
  - **Structured JSON (`.json`):** Accepts `segments[]` objects with `speaker`, `text`, and optional `start_ms`/`end_ms`.
- **Exports (`GET /api/v1/meetings/{id}/export?format=`):** `md`, `txt`, `vtt` (validates source timestamps exist), and `json`.
- **Interactive Swagger / OpenAPI UI:** `http://127.0.0.1:8000/docs`

---

## 9. Testing & Contract Verification Commands

```powershell
# Backend unit, integration, and API tests (uses isolated temp SQLite DBs)
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Regenerate & verify OpenAPI -> TypeScript API contracts
.\.venv\Scripts\python.exe -m app.export_openapi
cd ..\frontend
npm run generate:types
npm run check:contracts

# Frontend static & production build gates
npm run typecheck
npm run lint
npm run build
```

---

## 10. Production Deployment & SQLite Constraints

### Frontend (Vercel)
1. Import this repository into Vercel with **Root Directory** set to `frontend`.
2. Set environment variable `NEXT_PUBLIC_API_BASE_URL` to your deployed backend HTTPS URL.
3. Deploy (uses `frontend/vercel.json`).

### Backend (Render Persistent Disk or Fly.io Volume)
- **Render:** Use the included `render.yaml` Blueprint (`numInstances: 1`, `disk.mountPath: /data`, `DATABASE_URL=sqlite:////data/fireflies.db`). Set `CORS_ORIGINS` to your exact Vercel URL.
- **Fly.io:** Run `fly volumes create fireflies_data --size 1` and deploy using `backend/fly.toml` (`min_machines_running = 1`). Set `CORS_ORIGINS` via `fly secrets set CORS_ORIGINS=https://your-app.vercel.app`.
- **Health & Readiness Probes:** `/api/v1/health` (liveness) and `/api/v1/ready` (DB, FTS5, and pragma check).

### SQLite Persistence & Scaling Limitations
- **Never deploy SQLite on an ephemeral container filesystem**—data will be wiped on redeploy or restart. Always mount a persistent volume at `/data`.
- **Single-Instance Constraint:** SQLite supports only a **single backend instance (`replicas = 1`, `--workers 1`)**. Horizontal scaling across multiple replicas requires migrating `DATABASE_URL` to PostgreSQL (replacing FTS5 triggers with `tsvector` + GIN indexes) and placing uploaded media in S3-compatible storage behind `MediaStoragePort`.
- **Online Backup (WAL-safe):** `sqlite3 /data/fireflies.db ".backup '/data/backups/fireflies-backup.db'"`

---

## 11. Demo Limitations
- Shared single-workspace demonstration (no multi-tenant ACLs or user management).
- Local Demo OAuth, Demo Connectors, `local-extractive-demo` summaries, and `Heuristic (Local)` sentiment are explicitly local demonstrations.
- Real-time speech-to-text transcription and binary audio/video upload streaming are out of scope for the core assignment.
