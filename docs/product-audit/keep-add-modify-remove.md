# Keep, Add, Modify & Remove Recommendations

> **Strict Audit Rule:** No code, assets, or database records were modified during this audit. Every recommendation below is grounded in live captures, DOM metrics, and reference image comparisons.

---

## 1. KEEP — Preserve Without Unnecessary Rework

These components and subsystems already achieve high visual and functional fidelity and should be protected from regressions:

1. **Core Backend & Database Architecture (`backend/app/`)**
   - 19-table normalized SQLite schema with Alembic migrations (`0001`–`0004`), WAL mode, `foreign_keys=1`, FTS5 virtual tables + triggers, optimistic concurrency (`expected_version` / HTTP `409`), and `35/35` passing `pytest` tests.
2. **Official Brand Identity (`frontend/public/brand/brand-mark.webp`, `FirefliesLogo.tsx`, `IconRail.tsx`, `src/app/icon.png`)**
   - Lossless `400×400` WebP artwork cleanly deployed across Auth, Onboarding, Marketing, IconRail (old `AM` placeholder removed), Sidebar, Mobile Header/Drawer, and Favicon.
3. **3-Column Meeting Detail Workspace (`/meetings/[id]`)**
   - High parity with `WOnXh...` / `LLBu1...` / `Gr69i...`: Smart Search, AI Filters, Heuristic Sentiment, Speaker WPM/Talk-Time (only from real timestamps), inline Summary & Transcript editing with 409 conflict preservation, synced simulated playback bar, chapters, action items, and MD/TXT/JSON/VTT exports.
4. **Marketing Homepage (`/`), Split-Screen Auth (`/auth/login`, `/auth/signup`), and 5-Step Onboarding (`/onboarding`)**
   - Strong visual alignment with `download.png` through `download (13).png`, working 9-feature dynamic preview registry, Free-Plan Guarantee (zero payment card forms; `download (6).png` intentionally excluded).
5. **Interactive 7-Activity Get Started Reward Panel (`GetStartedChecklist.tsx`, `OnboardingExperienceModals.tsx`, `onboarding-rewards.ts`)**
   - High parity with the supplied reward panel reference (`0–70` pts, 7-segment progress bar, expandable active card, 7-step interactive tour, honest `Explored` badges for Desktop/Mobile previews, responsive mobile bottom sheet, `15/15` E2E PASS).
6. **Dynamic Seasonal Announcement Banner (`PromoTopBar.tsx`)**
   - Configuration-driven date-aware campaign registry with `Asia/Kolkata` timezone support, campaign-ID-keyed dismissal, and `12/12` passing unit tests.
7. **Core Shell Popovers & Overlays**
   - 2-column Account Popover (`screenshot-133353.png`), tabbed SQLite Notifications Drawer (`screenshot-134133.png`), and Global FTS5 Search Modal (`screenshot-134143.png`).
8. **AskFred Backend Architecture (`backend/app/services/ai/`)**
   - Clean `AIProvider` protocol, `GroqResponsesProvider` (`openai/gpt-oss-120b`), optional `OpenAIResponsesProvider`, stateless SQLite history passing (no `previous_response_id` dependency), 12 allow-listed tools, and strict write-confirmation workflow.

---

## 2. ADD — Genuinely Missing Features & Capabilities Supported by References

1. **Live Groq `openai/gpt-oss-120b` Activation & Live Acceptance Verification (P0)**
   - Add `GROQ_API_KEY` to `backend/.env`, restart FastAPI so `AI_PROVIDER=groq` takes effect, and run the 10-point live-model browser acceptance suite (greeting, general knowledge, meeting retrieval, multi-turn follow-up, tasks, proposal + confirmation, reload persistence, real SSE streaming, cancellation, rate-limit handling).
2. **`Group by` Selector on Task Manager (`/tasks`) (P1)**
   - Supported by reference `screenshot-2026-12-12-133415.png`. Add grouping by **Meeting**, **Priority**, or **Status** alongside existing Open/All tabs and filters.
3. **Persistence for Settings `Knowledge Base` & `MCP/API` Demo Key (`/settings`) (P2)**
   - Persist `knowledgeBases` and `demoApiKey` inside `PATCH /api/v1/settings` (`meeting_prefs` JSON) so changes survive page reload instead of resetting from React `useState`.
4. **Live Workspace Meeting Count in Header (`WorkspaceHeader.tsx`) (P2)**
   - Replace hardcoded `3 Free meetings` with actual persisted count from `useMeetings()` (e.g., `8 meetings · Free`) so header metadata is truthful.
5. **Contextual Sub-Nav Auto-Collapse Mode (P1)**
   - Supported by `screenshot-133855.png` (Meetings), `screenshot-133559.png` (Settings), and `screenshot-134059.png` (Voice Agents): when a route renders its own dedicated left sub-navigation panel, collapse `WorkspaceSidebar` automatically (with a one-click expand button) so desktop screens show 2 clean nav columns instead of 3.

---

## 3. MODIFY — Existing Components Needing Bug Fixes, Alignment, or Persistence

1. **Fix React Hydration Error `#418` on `/meetings/import` (P0)**
   - **File:** `frontend/src/app/(workspace)/meetings/import/page.tsx`
   - **Change:** Initialize `idempotencyKey` inside `useEffect` (or lazily on submit/input change) instead of `useState(() => newIdempotencyKey())` so SSR and client initial render match 100%.
2. **Prevent Floating `Get started` Pill Overlap on Scrollable Pages (P1)**
   - **Files:** `frontend/src/components/workspace/WorkspaceShell.tsx` (or `/meetings`, `/tasks`, `/integrations` page containers)
   - **Change:** Add `pb-20` bottom clearance on scrollable workspace routes so `Get started · X/7` never covers `/meetings` pagination (`< Prev | Next >`) or `/tasks` bottom-row action buttons.
3. **Standardize Cross-Page Workspace Typography Scale (P1)**
   - **Files:** `/scheduler`, `/plan`, `/tasks`, `/email-assistant`, `/slack-assistant`, `/voice-agents`, `/ai-skills`, `/analytics`, `/integrations`, `/settings`
   - **Change:** Align `h1` sizes and weights to a single workspace standard (`22–24px / font-medium` for hero/feature pages, `18px / font-semibold` for dense operational pages; remove `font-bold` `700` inside workspace routes).
4. **Wire Daily Brief Bottom Composer to AskFred Streaming (P2)**
   - **File:** `frontend/src/app/(workspace)/daily-brief/page.tsx`
   - **Change:** Connect the bottom `"Ask about this brief..."` composer to the AskFred conversational streaming endpoint (or clearly label it as FTS5 search) and remove non-functional `Auto`/microphone placeholders.
5. **Synchronize Integrations Demo State with Backend Settings (P2)**
   - **Files:** `IntegrationDetailView.tsx`, `/integrations/page.tsx`, `WorkspaceProvider.tsx`
   - **Change:** Mirror `connectedIntegrations` into `PATCH /api/v1/settings` alongside `workspaceStore` so backend tools and UI share one source of truth.
6. **Clean Stale QA Database Records (P1 — Operational Hygiene)**
   - Remove the 3 leftover `"QA Onboarding First Meeting"` rows and 3 stale `"HI"` chat threads from `backend/data/fireflies.db` before any live demo.

---

## 4. REMOVE — Unnecessary Clutter, Visual-Only & Misleading Controls

| What to Remove | Why It Is Unnecessary or Harmful | Replacement | Risk / What Could Break |
| :--- | :--- | :--- | :--- |
| **Hardcoded `"3"` in `WorkspaceHeader.tsx` (`"3 Free meetings"`)** | Misleading static number that contradicts the real SQLite meeting count (currently 11) and implies an artificial 3-meeting cap. | Dynamic badge showing real persisted meeting count + `"Free plan"` label linking to `/plan`. | Low — check `run_playwright_qa.py` does not assert exact `"3 Free meetings"` text (confirmed: it does not). |
| **Static visual-only `Security overview 2/3` badge in `settings/page.tsx`** | Non-clickable hardcoded `2/3` indicator that implies an incomplete security checklist with no way to resolve it. | Either remove the decorative badge or replace with a live link to the Recording & Privacy / Compliance section. | None — purely decorative `div`. |
| **Inactive `Auto` & microphone icons in `daily-brief/page.tsx` bottom composer** | Visual-only controls that do nothing when clicked, violating the zero-dead-controls rule. | Keep only the working prompt input + Send button (and Tools popover if wired). | None — no tests click those inactive icons. |
| **Legacy `checklistCompletedIds` field in `workspace-store.ts` (deferred cleanup)** | Superseded by the new idempotent `onboardingRewards` map (`0–70` pts); currently dual-written in a few legacy places. | `onboardingRewards` in `onboarding-rewards.ts`. | Low — verify no component still reads `checklistCompletedIds` before removing. |
| **Inflated synthetic `72.6k runs` labels on seeded AI Skills (`ai-skills/page.tsx`)** | Implies tens of thousands of production runs in a local demo SQLite workspace. | Label clearly as `"Reference template · 0 local runs"` (incrementing on actual `Try Skill` executions). | Low — verify `run_playwright_qa.py` E2E J5 only checks `ran=True, persisted=True`. |
