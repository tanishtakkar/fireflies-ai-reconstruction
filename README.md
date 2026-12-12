# Fireflies.ai — Full-Stack Meeting Intelligence Platform

A full-stack reconstruction of the Fireflies.ai meeting notes, interactive transcription, and AI workspace platform built with **Next.js 15 (App Router, strict TypeScript)**, **Tailwind CSS**, **TanStack Query v5**, **FastAPI (Python 3.13)**, **SQLAlchemy 2.0**, **Alembic**, and **SQLite with FTS5 full-text search**.

- **Public GitHub Repository:** https://github.com/tanishtakkar/fireflies-ai-reconstruction
- **Local Frontend URL:** http://localhost:3005
- **Local Backend API URL:** http://127.0.0.1:8000/api/v1
- **Local Swagger / OpenAPI Docs:** http://127.0.0.1:8000/docs
- **Cloud Deployment Status:** Deployment blueprints (`render.yaml`, `backend/fly.toml`, `backend/Dockerfile`, `frontend/vercel.json`) are verified and ready; live cloud URLs are pending deployment once Render/Fly.io and Vercel tokens are connected.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 15 (`15.5.29`), React 19, TypeScript (strict), Tailwind CSS `3.4.19`, Framer Motion, Lucide Icons, TanStack Query v5, `openapi-typescript` |
| **Backend** | Python 3.13, FastAPI (synchronous handlers), Pydantic v2, SQLAlchemy 2.0 (synchronous sessions), Alembic, Pytest, HTTPX |
| **Database** | SQLite 3 with controlled one-time WAL initialization, per-connection `foreign_keys=ON`, `busy_timeout=5000`, `synchronous=NORMAL`, and FTS5 virtual tables + triggers (with parameterized `LIKE` fallback) |

---

## Implemented Features

- **Marketing, Demo Auth & 5-Step Onboarding:** 10-section homepage (`/`), split-screen demo auth (`/auth/login`, `/auth/signup`), and 5-step onboarding (`/onboarding`) with 9 dynamic feature previews and a card-free Free Forever exit.
- **Home Dashboard & Grounded AskFred (`/dashboard`):** 46px icon rail, collapsible 220px sidebar, 2-column profile popover, tabbed SQLite-backed Notifications Drawer, AskFred composer grounded in SQLite FTS5 search, 4 quick-action cards, and 7-item onboarding checklist.
- **Meetings Library (`/meetings`):** Channel filters (`All Meetings`, `My Meetings`, `Voice Agent Meetings`, `Uploads NEW`, `Shared With Me`), dynamic topic channels, participant/status filters, sorting, pagination, and full CRUD.
- **Transcript Import (`/meetings/import`):** Drag-and-drop, file picker, or paste for `.txt`, `.vtt`, and `.json` (up to 5 MB) with atomic transactions, SHA-256 checksums, and `Idempotency-Key` deduplication.
- **3-Column Meeting Detail (`/meetings/[id]`):**
  - *Column 1:* Smart Search, `Heuristic (Local)` sentiment filters, honest speaker talk-time & WPM analytics (explicitly unavailable when source timestamps are absent).
  - *Column 2:* Editable AI summary sections, chapters with timestamp seek, extractive summary regeneration (`local-extractive-demo`), action items, and topics.
  - *Column 3:* Interactive speaker-labeled transcript with inline editing, optimistic concurrency (`409 Conflict` preservation), overlapping-interval deterministic highlighting, auto-scroll pause/resume, and MD/TXT/VTT/JSON exports.
- **Full Dashboard Modules:** Daily Brief (`/daily-brief`), Meeting Prep (`/meeting-prep`), Scheduler & Booking Links (`/scheduler`), Task Manager (`/tasks`), Email Assistant (`/email-assistant`), Slack Assistant (`/slack-assistant`), AI Skills (`/ai-skills` with local extractive "Try Skill" runner), Voice Agents (`/voice-agents`), Workspace Analytics (`/analytics`), Integrations Directory (`/integrations`, `/integrations/[slug]`), Personal & Team Settings (`/settings`), and informational Plan Comparison (`/plan`, strictly zero credit card/checkout forms).

---

## Local Installation & Running

### 1. Backend (FastAPI + SQLite)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (Next.js 15)
```bash
cd frontend
npm install
Copy-Item .env.example .env.local
npm run check:contracts
npm run build
npx next start --port 3005
```

---

## Environment Configuration

- **`backend/.env.example`**: `DATABASE_URL` (SQLite path), `CORS_ORIGINS` (comma-separated frontend origins), `MAX_IMPORT_BYTES` (default 5 MB).
- **`frontend/.env.example`**: `NEXT_PUBLIC_API_BASE_URL` (public backend base URL; never store backend secrets in `NEXT_PUBLIC_*`).

---

## Cloud Deployment (Persistent SQLite + Vercel)

1. **Backend (Render or Fly.io — Single Instance with Persistent Volume):**
   - **Render:** Connect `https://github.com/tanishtakkar/fireflies-ai-reconstruction` as a Blueprint using [`render.yaml`](render.yaml) (provisions a persistent disk at `/var/data`, runs `alembic upgrade head` + idempotent `app.seed` via [`backend/entrypoint.sh`](backend/entrypoint.sh)).
   - **Fly.io:** `cd backend && fly launch --no-deploy && fly volumes create fireflies_data --size 1 && fly deploy` using [`backend/fly.toml`](backend/fly.toml).
   - Set `CORS_ORIGINS` to your deployed Vercel frontend URL.
2. **Frontend (Vercel):**
   - Import `https://github.com/tanishtakkar/fireflies-ai-reconstruction` in Vercel with Root Directory `frontend` (uses [`frontend/vercel.json`](frontend/vercel.json)).
   - Set `NEXT_PUBLIC_API_BASE_URL` to your deployed Render/Fly.io backend URL.

---

## Demo Limitations & Guarantees

- **100% Free-Plan Guarantee:** No credit card, CVC, billing address, or Stripe checkout forms exist anywhere in the application.
- **Shared Demonstration Workspace:** Uses synthetic seeded data. Do not upload real confidential recordings or transcripts.
- **Explicit Demo Boundaries:** OAuth login, Gmail, Slack, Zoom, Calendar, and Telephony Voice Agents are local demonstration states; AI summaries, AI Skill runs, and sentiment filters are deterministic local extractive/heuristic implementations (`local-extractive-demo` / `Heuristic (Local)`).
