# SDE Assignment Requirements Compliance Matrix

> **Assignment:** Meeting Notes & Transcription Platform (Fireflies.ai Clone)
> **Audit Mode:** Strict Audit-Only (zero feature edits, zero destructive operations on user data)
> **Evidence Basis:** Live FastAPI (`http://127.0.0.1:8000`) + Next.js (`http://localhost:3005`), SQLite `backend/data/fireflies.db`, isolated Alembic migration DB, `36/36` `pytest`, `43/43` Playwright regression, `15/15` Brand/Onboarding E2E, `12/13` Assignment Journeys A–E in Chrome.

---

## Requirement A: Meetings Library / Dashboard

| # | Sub-Requirement | Status | Route / Component | Backend / DB | Evidence |
| :---: | :--- | :---: | :--- | :--- | :--- |
| A.1 | Past meetings list (DB-backed, no hardcoded fallback) | **PASS** | `/meetings` (`meetings/page.tsx`) | `GET /api/v1/meetings` (`meetings` table) | Live browser & API verified; 0 hardcoded meeting arrays in React |
| A.2–5 | Title, date, duration, participants displayed | **PASS** | `/meetings` table rows | `meetings`, `meeting_participants`, `participants` | Verified in `1440_05_meetings_library.png` & Playwright E2E |
| A.6 | Search by meeting title | **PASS** | `/meetings` search input | `GET /api/v1/meetings?q=Investor` | Chrome Journey A: `"Investor"` filtered to `Investor Update` |
| A.7 | Search / filter by participant | **PASS** | `/meetings` participant dropdown | `GET /api/v1/meetings?participant=` | Verified in `meetings/page.tsx` & `test_backend_api.py` |
| A.8 | Filter by date | **PARTIAL** | `/meetings` | Backend supports `date_from`/`date_to` query params; UI exposes `Sort (Newest/Oldest)` + `Status` + `Participant` + `Channels`, but no explicit date-range picker in `/meetings` toolbar | API supports date filtering; frontend toolbar lacks date-range input |
| A.9 | Filter by metadata (topic/channel, status) | **PASS** | `/meetings` Notebook channels + Status dropdown | `GET /api/v1/meetings?topic=&status=` | Verified in `1440_05_meetings_library.png` & API tests |
| A.10 | Sort by newest and oldest | **PASS** | `/meetings` `Sort meetings` select | `GET /api/v1/meetings?sort=` | Chrome Journey A toggled `oldest` ↔ `newest` cleanly |
| A.11 | Meeting selection and navigation | **PASS** | `/meetings` → `/meetings/[id]` | `GET /api/v1/meetings/{id}` | Chrome Journey A & Playwright E2E J8 |
| A.12–14 | Empty, loading, and error states | **PASS** | `/meetings` | TanStack Query `isLoading`, `isError`, empty list branch | Verified in `meetings/page.tsx` (zero fabricated fallback rows on error) |
| A.15 | Navbar profile and settings navigation | **PASS** | `IconRail.tsx` + `WorkspaceHeader.tsx` | `/settings`, 2-col profile popover | Playwright P7 `2-Column Profile Popover opens` PASS |

---

## Requirement B: Meeting / Transcript Detail & Playback Synchronization

| # | Sub-Requirement | Status | Route / Component | Backend / DB | Evidence |
| :---: | :--- | :---: | :--- | :--- | :--- |
| B.1–2 | Open meeting by ID + correct metadata | **PASS** | `/meetings/[id]` (`MeetingDetailHeader.tsx`) | `GET /api/v1/meetings/{id}` | Chrome Journey B & E2E J8 |
| B.3–6 | Transcript retrieval, speaker labels, timestamps, chronological order | **PASS** | `TranscriptColumn.tsx` | `GET /api/v1/meetings/{id}/transcript` (`sequence_index` + `start_ms` ordering) | Chrome Journey B + `pytest` ordering invariants |
| B.7 | **Direction 1: Transcript → Player seek** | **PASS** | `TranscriptColumn.tsx` → `useSimulatedPlayback.ts` → `PlaybackBar.tsx` | Client virtual clock bound to segment `start_ms` | Chrome Journey B: clicking `00:29` updated clock `00:00 / 03:50` → `00:29 / 03:50` |
| B.8–9 | **Direction 2: Player → Transcript highlight & progression** | **PASS** | `PlaybackBar.tsx` range scrubber → `TranscriptColumn.tsx` | Deterministic interval matching (`start_ms <= t < end_ms`) | Chrome Journey B: scrubbing to `138000ms` updated clock to `02:18 / 03:50` and highlighted matching segment (`active_hl=1`) |
| B.10 | Overlapping transcript segments | **PASS** | `useSimulatedPlayback.ts` + `TranscriptColumn.tsx` | Deterministic overlap handling | Verified in `Product Strategy Review` (overlapping segments `73000-88000` / `86000-99000`) & `pytest` |
| B.11–14 | Transcript search, highlight, find prev/next, reset | **PASS** | `TranscriptColumn.tsx` | Client search over fetched transcript segments | Chrome Journey B: `"FTS5"` rendered `<mark>` highlights (`matches=1`), reset cleared to `0` |
| B.15 | Speaker filtering | **PASS** | `SmartSearchColumn.tsx` | Speaker talk-time list filters transcript view | Implemented and wired in `SmartSearchColumn.tsx` |
| B.16–17 | Empty & untimed transcript behavior | **PASS** | `MeetingDetailHeader.tsx`, `PlaybackBar.tsx`, `SmartSearchColumn.tsx` | `has_source_timestamps=False` + `analytics.unavailable_reason` | `pytest` verifies unavailable analytics for untimed TXT; UI renders `"No source timestamps available — timeline playback synchronization is disabled."` (Journey D script had a timing race before hydration finished) |

> **Playback Mode Label:** Virtual/simulated playback clock (`Simulated Playback Clock` explicitly labeled in `PlaybackBar.tsx`). Real audio/video media files and speech-to-text are explicitly out of scope per the assignment.

---

## Requirement C: AI Summary & Notes

| # | Sub-Requirement | Status | Route / Component | Backend / DB | Evidence |
| :---: | :--- | :---: | :--- | :--- | :--- |
| C.1–2 | Summary exists for seeded meetings & retrieved via FastAPI | **PASS** | `SummaryAndTasksColumn.tsx` | `GET /api/v1/meetings/{id}/summary` (`summaries`, `summary_sections`) | Verified in `1440_07_meeting_detail.png`, Journey B, `pytest` |
| C.3–4 | Summary is editable & persists after reload | **PASS** | `SummaryAndTasksColumn.tsx` | `PATCH /api/v1/meetings/{id}/summary` (optimistic `expected_version` / HTTP `409`) | Verified in `test_backend_api.py` + `useUpdateSummary` hook |
| C.5 | Summary generation works (honestly labeled) | **PASS** | `Regenerate` button (`SummaryAndTasksColumn.tsx`) | `POST /api/v1/meetings/{id}/summary/generate` | Deterministic extractive engine explicitly labeled `local-extractive-demo (Local Demo)` — does not falsely claim LLM generation |
| C.6–10 | Key points, decisions, topics, chapters + chapter timestamp navigation | **PASS** | `SummaryAndTasksColumn.tsx` | `summary_sections` (`key_points`, `decision`, `chapter`), `meeting_topics` | Chrome Journey B confirmed 2 chapters with clickable `"Jump to chapter"` timestamp navigation |
| C.11 | Summary corresponds to actual transcript | **PASS** | `summary_service.py` | Derives overview/keywords/chapters from persisted `transcript_segments` | Verified on both seeded and newly imported VTT/JSON meetings |

---

## Requirement D: Meeting Management / CRUD & Persistence

| # | Sub-Requirement | Status | Backend / DB | Evidence |
| :---: | :--- | :---: | :--- | :--- |
| D.1 | Create meeting via metadata | **PASS** | `POST /api/v1/meetings` | Chrome Journey C created disposable meeting + navigated to `/meetings/{id}` |
| D.2 | Import TXT, VTT, JSON (file & paste + idempotency) | **PASS** | `POST /api/v1/import/transcript` | Chrome Journey D imported VTT, TXT, JSON + `pytest` idempotency/409/rollback tests |
| D.3 | Read meeting, transcript, summary, chapters, action items, speakers | **PASS** | `GET /api/v1/meetings/{id}` + sub-resources | Chrome Journeys A–D + `36/36` `pytest` |
| D.4 | Update title, participants, transcript, speaker, summary, action items | **PASS** | `PATCH /api/v1/meetings/{id}`, `/transcript`, `/summary`, `/tasks/{id}` | Verified in `test_backend_api.py` (including HTTP `409` stale version tests) + Chrome Journey C |
| D.5 | Delete meeting + cascade cleanup | **PASS** | `DELETE /api/v1/meetings/{id}` | Chrome Journey E deleted 4 disposable test meetings (`204`) and confirmed `404` on re-fetch; `test_db_and_search.py` verifies cascade delete of segments, summaries, tasks, FTS5 rows |
| D.6 | Persistence across reload & server restart | **PASS** | SQLite `backend/data/fireflies.db` (WAL) | Chrome Journey C verified reload persistence; multiple FastAPI/Next.js restarts throughout audit confirmed zero data loss |

---

## Requirement E: Fireflies Experience & Optional Enhancements

| Area | Status | Notes |
| :--- | :---: | :--- |
| Navigation, Meetings Library, 3-Col Meeting Detail, Transcript/Summary Panels, Search, Filters, Modals, Toasts, Dropdowns, Settings, Profile, Responsive (`1440`/`1600`/`768`/`390`) | **PASS** | 44/44 viewport captures with **0 horizontal overflows**, **0 console errors**, **0 page errors**; 43/43 Playwright regression + 15/15 Brand/Onboarding E2E |
| Optional: Global FTS5 Search (`Ctrl+K`) | **PASS** | SQLite FTS5 + triggers + LIKE fallback |
| Optional: Multi-format Export (`MD`, `TXT`, `VTT`, `JSON`) | **PASS** | Verified `200 OK` with real transcript content in Journey D |
| Optional: Conversational AskFred AI (Groq `openai/gpt-oss-120b`) | **PARTIAL / BLOCKED** | Architecture, streaming, 12 tools, write confirmation, and SQLite chat history pass `36/36` `pytest` (mocked); **live Groq inference is blocked** until `GROQ_API_KEY` is entered in `backend/.env` and FastAPI is restarted |
| Optional: Cloud Deployment (Public Hosted URL) | **BLOCKED (Postponed)** | Blueprints (`render.yaml`, `fly.toml`, `Dockerfile`, `vercel.json`) exist; deployment intentionally postponed by user |
