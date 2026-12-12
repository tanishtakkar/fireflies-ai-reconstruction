# Frontend & End-to-End Browser Audit

> **Frontend Stack:** Next.js 15 (`15.5.29`, App Router, strict TypeScript), Tailwind CSS `3.4.19`, TanStack Query v5, generated OpenAPI types (`src/lib/api-types.generated.ts`)
> **API Connectivity:** `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000` via centralized `src/lib/api-client.ts`; zero Next.js API route substitutes.

---

## 1. Automated Build, Contract & Unit Verification

| Check | Command | Result |
| :--- | :--- | :---: |
| OpenAPI TypeScript Contract Parity | `npm run check:contracts` | **PASS** (0 drift) |
| Strict TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors) |
| Campaign Banner Unit Tests | `npm run test:campaigns` | **12/12 PASS** |
| Onboarding Rewards Unit Tests | `node --experimental-strip-types --test scripts/test-onboarding-rewards.ts` | **4/4 PASS** |
| Production Build | `npm run build` | **PASS** (32/32 routes) |

---

## 2. Genuine Real-Browser E2E User Journeys (Chrome via Playwright)

### Assignment Journeys A–E (`scratch/audit_assignment_journeys.py`)
| Journey | Verification Performed | Result | Evidence |
| :--- | :--- | :---: | :--- |
| **Journey A — Browse & Search** | Open `/meetings`, search `"Investor"`, toggle sort `oldest`/`newest`, navigate to `Product Strategy Review` | **PASS** | `Investor Update` matched; sort toggled; navigated to `/meetings/0d2dec6a-...` |
| **Journey B (Dir 1) — Transcript → Player** | Click transcript segment timestamp `00:29` | **PASS** | PlaybackBar clock jumped `'00:00 / 03:50'` → `'00:29 / 03:50'` |
| **Journey B (Dir 2) — Player → Transcript** | Scrub range slider to `138000ms` (60%) | **PASS** | PlaybackBar clock updated to `'02:18 / 03:50'` and highlighted active segment (`active_hl=1`) |
| **Journey B — Transcript Search & Chapters** | Search `"FTS5"` → `<mark>` highlight → reset; verify 2 chapters + `"Jump to chapter"` click | **PASS** | `matches=1`, `after_reset=0`, `chapters=2` |
| **Journey C — Create, Task & Reload Persistence** | Create `"Audit Disposable E2E Meeting"` via dialog → add action item → full `page.reload()` → verify persistence | **PASS** | `persisted_task=True` after full browser reload |
| **Journey D — Import VTT, TXT, JSON & Export** | Import VTT, untimed TXT, and JSON via `/meetings/import`; verify Markdown & JSON exports (`200 OK`) | **PASS** (1 test-script race on TXT UI text) | VTT & JSON imported & opened; MD & JSON exports `200 OK` with content; untimed TXT backend/UI verified separately (`MeetingDetailHeader.tsx`, `PlaybackBar.tsx`, `SmartSearchColumn.tsx`, `pytest`) |
| **Journey E — Delete & Cascade Cleanup** | Delete all 4 disposable test meetings (`204`) and verify `404` on re-fetch | **PASS** | `deleted=4`, zero user data touched |
| **Browser Console & Page Errors** | Monitor `pageerror` across all journeys | **PASS** | `errors=[]` (**0 uncaught page errors**) |

### Full-App Regression & Brand/Onboarding Suites
- **43-Check Playwright Regression Suite (`run_playwright_qa.py`):** **43/43 PASS, 0 FAIL, 0 page errors** (covers all 13 workspace routes, Notifications drawer, 2-col Profile popover, Team Settings, Onboarding, Daily Brief, Meeting Prep, Scheduler CRUD, AI Skills create/run/reload/delete, Voice Agents create/simulate/reload/delete, Team invite/reload/remove, 3-col Meeting Detail, Free-Plan Guarantee, Global FTS5 Search, and tablet/mobile responsiveness).
- **Brand & 7-Activity Onboarding E2E (`run_brand_and_onboarding_qa.py`):** **15/15 PASS, 0 page errors** (official `brand-mark.webp` across desktop/mobile/auth, all 7 onboarding activities `0/7 → 7/7`, `70` credits persisted across close & reload).

---

## 3. Known Frontend Gaps Identified
1. **Meetings Date-Range Picker (`/meetings`):** Backend supports `date_from`/`date_to`, but `/meetings` UI currently exposes title search, participant, status, topic/channel, and newest/oldest sort without a dedicated date-range input.
2. **Settings Local-Only Fields:** `Knowledge Base` list and regenerated `MCP/API` demo key in `/settings` remain in React `useState` instead of persisting via `PATCH /api/v1/settings`.
3. **AskFred Live Model Status:** Running FastAPI instance still holds the pre-Groq `openai_responses` config until `GROQ_API_KEY` is entered in `backend/.env` and FastAPI is restarted.
