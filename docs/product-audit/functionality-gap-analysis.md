# Functionality & Backend Integration Gap Analysis

> **Evidence Basis:** Live inspection of FastAPI (`http://127.0.0.1:8000`, 19 SQLite tables, Alembic `0001`–`0004`, `35/35` pytest), Next.js production server (`http://localhost:3005`), Playwright E2E tests (`43/43` regression + `15/15` brand/onboarding), and live browser capture diagnostics (`audit_metrics.json`).

---

## 1. Live System & Runtime Health Snapshot

- **Backend Health (`/api/v1/health`):** `200 OK`
- **Backend Readiness (`/api/v1/ready`):** `200 OK`, SQLite `3.45.3`, FTS5 `true`, Pragmas: `journal_mode=wal`, `foreign_keys=1`, `busy_timeout=5000`, `synchronous=1`.
- **Uncaught Browser Page Error Found (P0):**
  - Route: `/meetings/import`
  - Error: `Minified React error #418` (hydration text mismatch).
  - Root Cause: Client-only random `newIdempotencyKey()` initialized during SSR render in `meetings/import/page.tsx` produces a different string on server vs client hydration.
- **AskFred AI Runtime State (P0 Blocker for Live Conversational Demo):**
  - Codebase now includes `GroqResponsesProvider` (`backend/app/services/ai/groq_provider.py`, `openai/gpt-oss-120b`, `https://api.groq.com/openai/v1`) and `build_ai_provider` factory (`AI_PROVIDER=groq`), verified by `35/35` mocked/unit `pytest`.
  - **HOWEVER, live inference is NOT yet active:**
    1. `GROQ_API_KEY=` in `backend/.env` has not been populated yet.
    2. The currently running FastAPI process was launched prior to the Groq migration, so `GET /api/v1/chat/status` still reports `provider: "openai_responses", model: "gpt-4.1-mini"`.
    3. The configured OpenAI account previously returned `credit_balance_exhausted` after `HTTP 200 OK` / `response.created`.
  - **Honest Verification Boundary:** Multi-turn context, SSE streaming, 12 tool calls, and explicit write confirmation are **verified via mocked automated tests (`pytest`)**, NOT yet verified live against `openai/gpt-oss-120b` on Groq.

---

## 2. Feature-by-Feature Functional Classification

| Application Area / Control | Classification | Backend / Persistence | Survives Reload? | Real Gap or Limitation |
| :--- | :--- | :--- | :---: | :--- |
| **AskFred Conversational AI (`/dashboard`)** | **Partially functional** (live key pending) | SQLite `chat_conversations` & `chat_messages`; `POST .../messages/stream`; `POST .../actions/confirm` | Yes | Backend streaming, 12 allow-listed tools, and write-confirmation flow are implemented and unit-tested (`35/35`), but **live Groq `openai/gpt-oss-120b` verification is blocked** until `GROQ_API_KEY` is saved in `backend/.env` and FastAPI is restarted. |
| **Meetings Library (`/meetings`)** | **Fully functional** | `GET/POST/PATCH/DELETE /api/v1/meetings` (SQLite) | Yes | Search, participant/status/topic/channel filters, pagination, CRUD, and right-side AskFred panel all work. 3 stale QA meetings remain in local DB. `Shared With Me` is explicitly an honest non-collaborative placeholder. |
| **Transcript Import (`/meetings/import`)** | **Partially functional** (P0 hydration bug) | `POST /api/v1/import/transcript` (VTT, TXT, JSON + `Idempotency-Key`) | Yes | Import persistence works end-to-end, but triggers **React Hydration Error #418** on initial page load. |
| **3-Column Meeting Detail (`/meetings/[id]`)** | **Fully functional** | `/transcript`, `/summary`, `/summary/generate`, `/tasks`, `/export` | Yes | Summary & transcript inline edits with `expected_version` / HTTP `409` conflict handling, transcript search + prev/next highlight, synced simulated playback clock, chapters, speaker WPM/talk-time, and MD/TXT/JSON/VTT export all work. |
| **Task Manager (`/tasks`)** | **Fully functional** | `GET/POST/PATCH/DELETE /api/v1/tasks` (SQLite) | Yes | Open/All tabs, search, status/priority filters, inline `+ New Task`, completion toggle, deletion, and timestamp deep-links work. Missing `Group by` selector from reference `133415.png`. |
| **Global Search (`Cmd/Ctrl+K`)** | **Fully functional** | `GET /api/v1/search?q=` (SQLite FTS5) | N/A | Debounced search across meetings, transcripts, summaries, and tasks with timestamp jump links. |
| **Daily Brief (`/daily-brief`)** | **Partially functional** | `GET /api/v1/briefs/daily` (computed from SQLite) | Yes | Grounded meeting recaps & priority tasks work; bottom composer's `Auto` selector and microphone icon are **visual-only** placeholders, and Q&A uses FTS5 search rather than the new AskFred conversational stream. |
| **Meeting Prep (`/meeting-prep`)** | **Fully functional** | `GET /api/v1/briefs/meeting-prep` + `PATCH /api/v1/meetings/{id}` | Yes | Grounded participant context, past action items, and persisted talking points. |
| **Scheduler (`/scheduler`)** | **Fully functional** (Demo calendar) | `GET/POST/PATCH/DELETE /api/v1/scheduler-links` (SQLite) | Yes | Full CRUD + interactive booking link preview. External Google/Outlook Calendar sync is honestly demo-only. |
| **AI Skills (`/ai-skills`)** | **Partially functional** | `GET/POST/PATCH/DELETE /api/v1/ai-skills` + `POST .../run` | Mostly | Skill CRUD, enable/disable, and `Try Skill` against real persisted meetings work. However, the `Feed` tab run log is client-only state (lost on reload), and `72.6k` usage counters are static seed numbers. |
| **Voice Agents (`/voice-agents`)** | **Demo-only** (Config persisted) | `GET/POST/PATCH/DELETE /api/v1/voice-agents` (SQLite) | Yes | Agent CRUD, prompt builder, templates, and local conversation simulator work; no real PSTN/SIP telephony (honestly labeled). |
| **Email & Slack Assistants** | **Demo-only** | Grounded in persisted meetings + local demo toggle | Yes | Generates real follow-up email drafts and Slack channel recaps from SQLite meetings; no live Gmail/Slack OAuth (honestly labeled). |
| **Integrations (`/integrations`)** | **Demo-only** | Local `workspaceStore` (`connectedIntegrations`) | Yes | Discover/Connected tabs, category filters, search, and detail views work; connection toggles are local demo state (honestly labeled, not synced to SQLite `/api/v1/settings` `connected_integrations` consistently across all views). |
| **Personal & Team Settings (`/settings`)** | **Partially functional** | `GET/PATCH /api/v1/settings` + `GET/POST/PATCH/DELETE /api/v1/team/members` | Mostly | Recording, language, compliance, AI settings, cookies, and Team Teammates CRUD persist in SQLite. **Gaps:** (1) `Knowledge Base` list (`Sales`, `Engineering Docs`) is React `useState` only (lost on reload); (2) `Security overview 2/3` badge is **visual-only**; (3) `MCP & API` regenerated demo key is local `useState` only (lost on reload); (4) Team `Rules Engine` is informational preview only. |
| **Notifications Drawer** | **Fully functional** | `GET/PATCH/DELETE /api/v1/notifications`, `POST .../read-all` | Yes | All 4 tabs, unread filter, mark-read, mark-all-read, and dismiss persist in SQLite. |
| **Dynamic Seasonal Banner (`PromoTopBar`)** | **Fully functional** | Frontend campaign registry (`Asia/Kolkata` + configurable TZ) | Yes | Date-aware switching, campaign-ID-keyed dismissal, 12/12 unit tests passing. |
| **Get Started Reward Panel (7 Activities)** | **Fully functional** | Per-browser `localStorage` (`onboardingRewards`, max 70 pts) | Yes | All 7 activities verified E2E (`15/15` PASS), idempotent +10 accounting, honest `Explored` state for Desktop/Mobile previews, clear in-app demo points disclaimer. |
| **WorkspaceHeader `3 Free meetings` badge** | **Visual-only** | Hardcoded `"3"` in `WorkspaceHeader.tsx` | N/A | Displays static `3 Free meetings` regardless of actual persisted meeting count (currently 11 in SQLite). |
| **Plan Comparison (`/plan`)** | **Fully functional** (Free-safe) | Read-only comparison | N/A | Monthly/Annual toggle works; zero payment forms or credit-card fields; free access never blocked. |

---

## 3. Summary of Broken, Visual-Only, and Misleading Controls

| Control / Location | Status | Issue |
| :--- | :--- | :--- |
| `/meetings/import` initial render | **Broken (P0)** | Throws `Minified React error #418` hydration mismatch due to SSR random idempotency key. |
| `AskFred` live inference (`/dashboard`) | **Blocked (P0)** | Running FastAPI still points to OpenAI (`credit_balance_exhausted`); `GROQ_API_KEY` not yet added and FastAPI not yet restarted. |
| `WorkspaceHeader` `"3 Free meetings"` counter | **Misleading / Visual-only (P2)** | Hardcoded `"3"` does not match actual meeting count or explain unlimited free demo access. |
| `Daily Brief` composer `Auto` dropdown & mic icon | **Visual-only (P2)** | Non-functional decorative icons inside an otherwise working composer. |
| `Settings` -> `Security overview 2/3` badge | **Visual-only (P2)** | Static badge with no interactive target or live check. |
| `Settings` -> `Knowledge Base` & `MCP/API` key | **Partially functional (P2)** | Mutations stay in local `useState` and reset on page reload instead of persisting via `PATCH /api/v1/settings`. |
| `AI Skills` -> `Feed` tab | **Partially functional (P2)** | Skill run outputs do not persist across reloads. |
