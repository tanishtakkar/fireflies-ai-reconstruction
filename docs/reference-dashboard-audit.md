# Fireflies.ai Dashboard Reference Audit & Gap Analysis (Phase 7)

This document audits all **39 reference screenshots** in `REFERENCE IMAGES/DASHBOARD/` individually and maps each image to its application route, UI components, navigation entry, interactive requirements, backend persistence requirements, and current implementation status as of Phase 6.

---

## 1. Complete 39-Image Reference Inventory

| # | Filename | Dimensions (AR) | Screen / Section | Navigation Entry | Backend / Persistence Requirement | Pre-Phase 7 Status |
|---|---|---|---|---|---|---|
| 01 | `app.fireflies.ai_settings_team_meeting-recording.png` | 1438×1768 (0.81) | Team Settings — Meeting Recording (narrow/mobile view) | Settings → Team → Recording & Privacy | `PATCH /api/v1/settings` (`meeting_prefs` team policies) | Not implemented |
| 02 | `fireflies.ai_.png` | 1438×16384 (0.09) | Marketing Landing Page (full-page supplementary reference) | `/` | None (static marketing) | Already implemented (Phase 2) |
| 03 | `screenshot-2026-12-12-133157.png` | 2546×1470 (1.73) | Home Dashboard (`New Chat` / AskFred) | IconRail Home / Sidebar `+ New Chat` | Grounded `/api/v1/search` + persisted chats | Already implemented (Phase 3/5), refine quick cards & composer tools |
| 04 | `screenshot-2026-12-12-133230.png` | 2546×1470 (1.73) | Daily Brief | Sidebar `Daily Brief` (`/daily-brief`) | `GET /api/v1/briefs/daily` computed from persisted meetings/summaries/tasks | Partially implemented (query-param stub on `/dashboard`) |
| 05 | `screenshot-2026-12-12-133242.png` | 2546×1470 (1.73) | Daily Brief — Composer Tools/Connectors Popover | Composer Layers button | Reads/toggles connector & memory prefs | Not implemented |
| 06 | `screenshot-2026-12-12-133310.png` | 2546×1470 (1.73) | Meeting Prep | Sidebar `Meeting Prep` (`/meeting-prep`) | `GET /api/v1/briefs/meeting-prep` computed from persisted meetings/participants | Partially implemented (query-param stub on `/dashboard`) |
| 07 | `screenshot-2026-12-12-133323.png` | 2531×1457 (1.74) | Scheduler — Claim Your Booking Link | IconRail Calendar / Sidebar `Scheduler` (`/scheduler`) | `GET/POST/PATCH/DELETE /api/v1/scheduler-links` (SQLite `scheduler_links`) | Not implemented (redirected to `/integrations/google-calendar`) |
| 08 | `screenshot-2026-12-12-133353.png` | 1335×1463 (0.91) | Account & Profile Popover Menu (2-column) | IconRail Top Avatar | Workspace session + plan stats + links to Settings/Team/Scheduler/Plan | Partially implemented (compact 1-column menu) |
| 09 | `screenshot-2026-12-12-133415.png` | 2546×1470 (1.73) | Task Manager (`My Tasks \| All Tasks`, Group by, inline `+ New Task`, bottom composer) | Sidebar `Task Manager` (`/tasks`) | `GET/POST/PATCH/DELETE /api/v1/tasks` | Partially implemented (missing `My Tasks/All Tasks` tabs, Group-by, inline composer) |
| 10 | `screenshot-2026-12-12-133433.png` | 2546×1470 (1.73) | Email Assistant | Sidebar `Email Assistant` (`/email-assistant`) | Demo Gmail connection state + follow-up draft generator from persisted meetings | Partially implemented (linked to `/integrations/gmail`) |
| 11 | `screenshot-2026-12-12-133443.png` | 2546×1470 (1.73) | Slack Assistant | Sidebar `Slack Assistant` (`/slack-assistant`) | Demo Slack connection state + channel recap generator from persisted meetings | Partially implemented (linked to `/integrations/slack`) |
| 12 | `screenshot-2026-12-12-133455.png` | 2546×1470 (1.73) | Invite Your Teammates Modal | IconRail Bottom Invite icon / Team Settings | `POST /api/v1/team/members` (persisted demo teammates in SQLite `team_members`) | Partially implemented (ephemeral client state only) |
| 13 | `screenshot-2026-12-12-133522.png` | 2546×1470 (1.73) | Integrations — Discover (Featured Carousel + Category Chips + 3-col Grid) | IconRail Connectors / Sidebar `Connectors` (`/integrations`) | `GET/PATCH /api/v1/settings` (`connected_integrations`) | Partially implemented (missing featured carousel, `Discover \| Connected` tabs, expanded catalog) |
| 14 | `screenshot-2026-12-12-133534.png` | 2546×1470 (1.73) | Integrations — Discover (scrolled 3-col grid) | `/integrations` | Same as #13 | Partially implemented |
| 15 | `screenshot-2026-12-12-133548.png` | 2546×1470 (1.73) | Integrations — Connected Tab (Empty & Populated states) | `/integrations` (`Connected` tab) | Same as #13 | Not implemented |
| 16 | `screenshot-2026-12-12-133559.png` | 2546×1470 (1.73) | Personal Settings — Recording & Privacy | IconRail Settings (`/settings`) | `GET/PATCH /api/v1/settings` | Partially implemented (missing left Settings sub-nav, Personal/Team switcher, Search settings) |
| 17 | `screenshot-2026-12-12-133607.png` | 2546×1470 (1.73) | Personal Settings — Recording & Privacy (Clip alerts, Recording Rules, Notetaker name) | `/settings` | `PATCH /api/v1/settings` | Partially implemented |
| 18 | `screenshot-2026-12-12-133616.png` | 2546×1470 (1.73) | Personal Settings — Compliance Notification | `/settings` (Compliance tab) | `PATCH /api/v1/settings` | Not implemented |
| 19 | `screenshot-2026-12-12-133626.png` | 1033×320 (3.23) | Settings — Assistants Flyout (`Email Assistant`, `Slack Assistant`) | `/settings` (Assistants nav item) | Links to `/email-assistant` and `/slack-assistant` | Not implemented |
| 20 | `screenshot-2026-12-12-133638.png` | 3819×2205 (1.73) | Personal Settings — AI Settings (AI Skills access, Topic Tracker, Custom vocabulary, Summary template) | `/settings` (AI Settings tab) | `PATCH /api/v1/settings` | Not implemented |
| 21 | `screenshot-2026-12-12-133651.png` | 2546×1470 (1.73) | Personal Settings — Knowledge Base | `/settings` (Knowledge Base tab) | `PATCH /api/v1/settings` (demo knowledge bases list) | Not implemented |
| 22 | `screenshot-2026-12-12-133704.png` | 2546×1470 (1.73) | Personal Settings — MCP & API | `/settings` (MCP & API tab) | Local demo MCP URL & regenerable demo API key in `workspace_settings` | Not implemented |
| 23 | `screenshot-2026-12-12-133714.png` | 2546×1470 (1.73) | Personal Settings — Cookies & Privacy | `/settings` (Cookies tab) | `PATCH /api/v1/settings` | Not implemented |
| 24 | `screenshot-2026-12-12-133728.png` | 2546×1470 (1.73) | Team Settings — Recording & Privacy | `/settings` (`Team` switcher) | `PATCH /api/v1/settings` (`team_policies`) | Not implemented |
| 25 | `screenshot-2026-12-12-133736.png` | 2546×1470 (1.73) | Team Settings — Recording & Privacy (scrolled: Privacy, Email, Rules) | `/settings` (`Team` switcher) | `PATCH /api/v1/settings` | Not implemented |
| 26 | `screenshot-2026-12-12-133745.png` | 2546×1470 (1.73) | Team Settings — Compliance Notification | `/settings` (`Team` → Compliance) | `PATCH /api/v1/settings` | Not implemented |
| 27 | `screenshot-2026-12-12-133829.png` | 2546×1470 (1.73) | Team Settings — Rules Engine | `/settings` (`Team` → Rules) | Informational Enterprise workflow preview (no payment) | Not implemented |
| 28 | `screenshot-2026-12-12-133836.png` | 2546×1470 (1.73) | Team Settings — Teammates and Groups | `/settings` (`Team` → Teammates) | `GET/POST/PATCH/DELETE /api/v1/team/members` (SQLite `team_members`) | Not implemented |
| 29 | `screenshot-2026-12-12-133855.png` | 2546×1470 (1.73) | Meetings — My Meetings (Channels + List + Right `Ask Fred` panel) | IconRail Meetings (`/meetings`) | `GET /api/v1/meetings`, `GET /api/v1/search` | Partially implemented (missing `Voice Agent Meetings` & `Uploads` channel filters + right `Ask Fred` side panel) |
| 30 | `screenshot-2026-12-12-133907.png` | 2546×1470 (1.73) | Meetings — Voice Agent Meetings channel view | `/meetings` (`Voice Agent Meetings` channel) | Filtered meetings + link to `/voice-agents` | Not implemented |
| 31 | `screenshot-2026-12-12-133956.png` | 2546×1470 (1.73) | Meetings — Uploads channel view | `/meetings` (`Uploads` channel) | Filtered imported meetings + `+ Upload Meeting` CTA to `/meetings/import` | Partially implemented (`/meetings/import` exists, channel view missing) |
| 32 | `screenshot-2026-12-12-134008.png` | 2546×1470 (1.73) | Scheduler — Claim Your Booking Link (duplicate state of #07) | IconRail Calendar (`/scheduler`) | Same as #07 | Not implemented |
| 33 | `screenshot-2026-12-12-134017.png` | 2546×1470 (1.73) | AI Skills — Discover (Master-detail + Category filter + Toggle + `+ Create Skill`) | IconRail Sparkles (`/ai-skills`) | `GET/POST/PATCH/DELETE /api/v1/ai-skills` (SQLite `ai_skills`) | Not implemented |
| 34 | `screenshot-2026-12-12-134031.png` | 2546×1470 (1.73) | AI Skills — Active Skill / Enabled State & Categories | `/ai-skills` | Same as #33 | Not implemented |
| 35 | `screenshot-2026-12-12-134043.png` | 2546×1470 (1.73) | Analytics — Deal Intelligence & Team Analytics | IconRail BarChart (`/analytics`) | Computed from persisted SQLite meetings/tasks/transcripts + non-blocking Business info banner | Not implemented |
| 36 | `screenshot-2026-12-12-134059.png` | 2546×1470 (1.73) | Voice Agents — Prompt Builder, Templates & Agent List | IconRail Bot (`/voice-agents`) | `GET/POST/PATCH/DELETE /api/v1/voice-agents` (SQLite `voice_agents`) | Not implemented |
| 37 | `screenshot-2026-12-12-134113.png` | 2546×1470 (1.73) | Plan Comparison (`Free`, `Pro`, `Business`, `Enterprise` — Monthly/Annual) | IconRail Lightning / Header `Upgrade` (`/plan`) | Read-only informational comparison (strictly Free Plan; ZERO payment forms) | Partially implemented (compact modal only) |
| 38 | `screenshot-2026-12-12-134133.png` | 899×1129 (0.80) | Notifications Drawer (`All`, `Updates`, `Auto-Fill`, `Status NEW`, `Unread`, mark-all-read, dismiss) | Header Bell icon | `GET/PATCH/DELETE /api/v1/notifications` (SQLite `notifications`) | Partially implemented (static 2-item popover) |
| 39 | `screenshot-2026-12-12-134143.png` | 1762×386 (4.56) | Global Search Overlay Bar | Header Search icon / `Ctrl+K` | `GET /api/v1/search?q=` (FTS5) | Already implemented (Phase 5) |

---

## 2. Screen-by-Screen Gap Analysis & Phase 7 Implementation Plan

### Backend & Database Additions (Alembic Migration `0003_dashboard_extensions.py`)
1. **`ai_skills` table** (`GET/POST/PATCH/DELETE /api/v1/ai-skills`, plus `POST /api/v1/ai-skills/{id}/run` to run a skill locally against a persisted meeting transcript):
   - Fields: `id`, `name`, `slug`, `category`, `description`, `prompt_template`, `author`, `usage_count`, `is_enabled`, `is_custom`, `icon_color`, `created_at`, `updated_at`.
   - Seeded idempotently with 8 realistic skills across Engineering, Sales, Product, Healthcare, Education.
2. **`voice_agents` table** (`GET/POST/PATCH/DELETE /api/v1/voice-agents`):
   - Fields: `id`, `name`, `scope` (`my` | `team`), `template_type`, `instructions`, `greeting`, `voice_profile`, `language`, `is_active`, `demo_runs_count`, `created_at`, `updated_at`.
   - Seeded idempotently with 2 realistic demo agents.
3. **`scheduler_links` table** (`GET/POST/PATCH/DELETE /api/v1/scheduler-links`):
   - Fields: `id`, `title`, `slug`, `duration_minutes`, `availability_window`, `timezone`, `auto_join_fred`, `is_active`, `description`, `created_at`, `updated_at`.
   - Seeded idempotently with 1 default booking link.
4. **`team_members` table** (`GET/POST/PATCH/DELETE /api/v1/team/members`):
   - Fields: `id`, `name`, `email`, `role` (`admin` | `member` | `viewer`), `status` (`active` | `invited`), `created_at`, `updated_at`.
   - Seeded idempotently with the default workspace admin.
5. **`notifications` table** (`GET /api/v1/notifications`, `PATCH /api/v1/notifications/{id}`, `POST /api/v1/notifications/read-all`, `DELETE /api/v1/notifications/{id}`):
   - Fields: `id`, `title`, `body`, `category` (`updates` | `auto_fill` | `status`), `action_label`, `action_href`, `is_read`, `created_at`.
   - Seeded idempotently with 5 workspace-relevant notifications.
6. **Computed Intelligence Endpoints (No new tables — grounded in persisted SQLite meetings/summaries/tasks/transcripts):**
   - `GET /api/v1/briefs/daily` — Aggregates real persisted meetings, open/high-priority tasks, key decisions, and recent topics into a deterministic Daily Brief.
   - `GET /api/v1/briefs/meeting-prep` — Returns meeting prep briefs for persisted meetings with participant history, past action items, and key talking points.
   - `GET /api/v1/analytics/overview` — Computes real workspace metrics (meeting count, total duration, task completion rate, top topics, speaker talk counts) from persisted SQLite data.

### Frontend Sections & Routes to Build / Upgrade
1. **Navigation & Shell (`IconRail`, `WorkspaceSidebar`, `WorkspaceHeader`, `WorkspaceModals`)**:
   - Wire IconRail icons directly to `/dashboard`, `/meetings`, `/scheduler`, `/ai-skills`, `/analytics`, `/voice-agents`, `/plan` (and bottom: Invite modal backed by `/api/v1/team/members`, `/meetings/import`, `/integrations`, `/settings`, Help).
   - Upgrade top-left Avatar Profile Popover to the 2-column reference layout (#08).
   - Upgrade Header Bell to the full tabbed **Notifications Drawer** (#38) backed by `/api/v1/notifications`.
   - Wire Sidebar links directly to `/daily-brief`, `/meeting-prep`, `/scheduler`, `/tasks`, `/email-assistant`, `/slack-assistant`, `/integrations`.
2. **New Dedicated Routes**:
   - `/daily-brief` (#04, #05) — Persisted-data Daily Brief + date selector + composer with Tools/Connectors popover + grounded Q&A.
   - `/meeting-prep` (#06) — Persisted-data Meeting Prep + right-side meeting selector with Fred toggle + talking points composer.
   - `/scheduler` (#07, #32) — Claim Your Booking Link + full persisted booking-link CRUD & live demo booking preview.
   - `/email-assistant` (#10) — Reference Email Assistant layout + demo inbox connection toggle + real follow-up email drafter from persisted meetings.
   - `/slack-assistant` (#11) — Reference Slack Assistant layout + demo Slack connection toggle + real Slack recap previewer from persisted meetings.
   - `/ai-skills` (#33, #34) — Discover / Active Skills / Feed tabs, category filter, search, master-detail view, toggle enable/disable, Create/Edit/Delete Skill modal, and "Try Skill" runner against any persisted meeting.
   - `/voice-agents` (#36) — My agents / Team agents sidebar, prompt builder, 6 template cards, agent configuration editor, and local demo simulator.
   - `/analytics` (#35) — Real persisted workspace analytics + non-blocking Business Plan info banner.
   - `/plan` (#37) — 4-tier Monthly/Annual comparison page (100% Free-Plan safe, zero payment inputs).
3. **Upgraded Existing Routes**:
   - `/meetings` (#29, #30, #31) — Add `Voice Agent Meetings` and `Uploads` channel filters + right-side collapsible `Ask Fred` grounded assistant panel.
   - `/tasks` (#09) — Add `My Tasks | All Tasks` toggle, `Group by` selector, inline `+ New Task`, and bottom quick-add composer.
   - `/integrations` (#13, #14, #15) — Add `Discover | Connected` tabs, featured banner, expanded app catalog, category filter chips, and search.
   - `/settings` (#01, #16–#28) — Full Personal & Team Settings layout with left sub-navigation, `Search settings`, Recording & Privacy, Compliance Notification, AI Settings, Knowledge Base, MCP & API, Cookies, Team Policies, Rules preview, and persisted Teammates management.

---

## 3. Compliance & Product Guarantees
- **Free-Plan Guarantee:** Zero credit card, expiry, CVC, billing address, or Stripe checkout forms anywhere in `/plan`, `/analytics`, `/settings`, or modals.
- **Honest Demo Boundaries:** Gmail, Slack, Calendar, Telephony Voice Agents, and Team Invites are explicitly marked as local demo features; Daily Brief, Meeting Prep, Analytics, AI Skill runs, and AskFred are strictly grounded in persisted SQLite meeting data.
- **Reference Assets Untouched:** Zero files in `REFERENCE IMAGES/` modified or deleted.
