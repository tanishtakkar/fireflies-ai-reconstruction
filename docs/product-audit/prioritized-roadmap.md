# Prioritized Implementation Roadmap

> **Audit-Only Governance:** This roadmap defines the recommended execution order once authorized. No code has been changed during this audit.

---

## Priority Classification Legend
- **P0 — Critical:** Broken functionality, uncaught runtime errors, live AI blockers.
- **P1 — High:** Major layout/overlap defects, significant visual/navigation mismatch, stale demo data hygiene.
- **P2 — Medium:** Missing reference controls, partial persistence gaps, visual-only placeholders.
- **P3 — Low:** Secondary typographic/polish refinements.

---

## Roadmap Table

| Priority | ID | Improvement | Scope | Affected Files / Modules | Backend / DB Dependency | Testing Required | Regression Risk |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **P0** | R-01 | **Fix React Hydration Error `#418` on `/meetings/import`** | Small | `frontend/src/app/(workspace)/meetings/import/page.tsx` | None | Playwright reload check on `/meetings/import` (`0` page errors) + import E2E | Very Low |
| **P0** | R-02 | **Activate & Live-Verify Groq `openai/gpt-oss-120b` AskFred** | Small | `backend/.env` (user key), FastAPI restart | Existing `GroqResponsesProvider` (no schema change) | Live 10-point Groq acceptance test (greeting, EBITDA, meetings, follow-up, tasks, confirm, reload, stream, cancel, rate-limit) | Low |
| **P1** | R-03 | **Eliminate Floating `Get started` Pill Overlap on `/meetings` & `/tasks`** | Small | `WorkspaceShell.tsx` or `/meetings/page.tsx`, `/tasks/page.tsx`, `/integrations/page.tsx` | None | Visual screenshot check at `1440×900`, `1600×900`, `390×844` | Very Low |
| **P1** | R-04 | **Auto-Collapse AskFred Sidebar on Sub-Nav Routes (`/meetings`, `/settings`, `/voice-agents`)** | Medium | `WorkspaceSidebar.tsx`, `WorkspaceHeader.tsx` | None | Playwright 43-check suite + desktop `1440`/`1600` visual check | Medium (verify sidebar links remain 1-click accessible) |
| **P1** | R-05 | **Standardize Workspace Typography Scale (`h1` 18–24px, weights 500–600)** | Small | `/scheduler`, `/plan`, `/tasks`, `/email-assistant`, `/slack-assistant`, `/voice-agents`, `/ai-skills`, `/analytics`, `/integrations`, `/settings` | None | DOM computed-style audit + `npm run build` | Very Low |
| **P1** | R-06 | **Clean Stale QA Rows from Local Demo SQLite DB** | Tiny | `backend/data/fireflies.db` (delete 3 `"QA Onboarding First Meeting"` & 3 `"HI"` chats) | Existing DELETE endpoints | Verify `/meetings`, `/daily-brief`, and Sidebar `Chats` show clean seeded data | None |
| **P2** | R-07 | **Add `Group by` (Meeting / Priority / Status) to Task Manager** | Medium | `frontend/src/app/(workspace)/tasks/page.tsx` | None (uses existing `/api/v1/tasks`) | Playwright task grouping + completion E2E | Low |
| **P2** | R-08 | **Persist Settings `Knowledge Base` & `MCP/API` Demo Key in SQLite** | Small | `frontend/src/app/(workspace)/settings/page.tsx` | Existing `PATCH /api/v1/settings` (`meeting_prefs` JSON, no migration) | Reload persistence test on `/settings` | Low |
| **P2** | R-09 | **Replace Hardcoded `"3 Free meetings"` & Remove Visual-Only Controls** | Small | `WorkspaceHeader.tsx`, `daily-brief/page.tsx`, `settings/page.tsx` (`Security overview 2/3`), `ai-skills/page.tsx` | Existing `useMeetings()` | `npm run typecheck`, `npm run lint`, Playwright 43-check suite | Low |
| **P2** | R-10 | **Sync Demo Integrations Toggle with Backend `/api/v1/settings`** | Small | `WorkspaceProvider.tsx`, `IntegrationDetailView.tsx`, `/integrations/page.tsx` | Existing `PATCH /api/v1/settings` | Toggle + reload verification across `/integrations` & `/dashboard` | Low |
| **P3** | R-11 | **Remove Superseded Legacy `checklistCompletedIds` & Persist AI Skill `Feed` Runs** | Medium | `workspace-store.ts`, `ai-skills/page.tsx`, optional lightweight `ai_skill_runs` or `meeting_prefs` log | Optional (keep minimal) | Unit tests + Playwright E2E J5 | Low |

---

## Recommended Execution Waves

1. **Wave 1 — Demo-Readiness Critical Fixes (P0 + P1 Hygiene, ~15 min):** `R-01`, `R-02`, `R-06`. Resolves the only uncaught React error, activates live free-tier Groq AI, and cleans demo data.
2. **Wave 2 — Visual & Layout Polish (P1, ~30 min):** `R-03`, `R-04`, `R-05`. Fixes bottom-right pill overlap, eliminates triple-sidebar squeeze, and unifies workspace typography.
3. **Wave 3 — Functional Completeness & Honesty Pass (P2–P3, ~30 min):** `R-07`, `R-08`, `R-09`, `R-10`, `R-11`. Closes every remaining visual-only or non-persisted control.
