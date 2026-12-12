# Master Reference Image Inventory

> **Audit Scope:** Complete recursive discovery of `REFERENCE IMAGES/` (including `DASHBOARD/`, `DASHBOARD.zip`, and `Plan meeting transcription app_files/`).
> **Strict Audit Rule:** Zero files in `REFERENCE IMAGES/` were modified, deleted, or overwritten. All images were detected by magic bytes (not file extension alone) to ensure zero extensionless assets were missed.

---

## 1. Discovery Summary

| Metric | Count | Notes |
| :--- | :---: | :--- |
| **Total files discovered in `REFERENCE IMAGES/`** | **108** | Across 3 directories |
| **Actual image files detected (magic bytes)** | **78** | 54 `.png` + 24 extensionless JPEG/PNG images in `Plan meeting transcription app_files/` |
| **Non-image files discovered** | **30** | 25 `.css`, 2 `.html`, 2 `.download`, 1 `DASHBOARD.zip` |
| **Archives inspected** | **1** | `REFERENCE IMAGES/DASHBOARD.zip` (39 entries — **0 missing** from `REFERENCE IMAGES/DASHBOARD/`; already 100% extracted) |
| **Exact byte-for-byte duplicates** | **0** | Verified via SHA-256 across all 78 images |
| **Visual / state duplicates** | **2** | `screenshot-2026-12-12-134008.png` (Scheduler alt/dup of `133323.png`), `fireflies.ai_.png` (full-page marketing composite overlapping `download (9)-(13).png`) |
| **Unsupported / unreadable image files** | **0** | All 78 images readable and classified |
| **Images individually inspected** | **78 / 78 (100%)** | 14 root PNGs + 25 embedded assets (Phase 1 audit) + 39 `DASHBOARD/` PNGs (Phase 7 audit) + re-verified in this Master Audit |

### Directories Inspected
1. `REFERENCE IMAGES/` — 16 files (`14` PNG screenshots, `1` HTML, `1` `DASHBOARD.zip`)
2. `REFERENCE IMAGES/DASHBOARD/` — 39 files (`39` PNG screenshots)
3. `REFERENCE IMAGES/Plan meeting transcription app_files/` — 53 files (`25` actual images: 1 `.png` + 24 extensionless JPEG/PNG; plus 25 `.css`, 1 `.html`, 2 `.download`)

---

## 2. Group A — Root Primary Screenshots (`REFERENCE IMAGES/`, 14 Images)

| # | Filename | Path | Format & Size | Classification | Screen / Subject |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 01 | `download.png` | `REFERENCE IMAGES/download.png` | PNG `2048×1187` | Authentication/onboarding | Onboarding Step 1 — 9-feature 3×3 grid (incl. Fireflies Fly) + right dynamic showcase |
| 02 | `download (1).png` | `REFERENCE IMAGES/download (1).png` | PNG `2048×1191` | Authentication/onboarding | Split-screen Auth (Google, Microsoft, Apple, SSO + meeting showcase & reviews) |
| 03 | `download (2).png` | `REFERENCE IMAGES/download (2).png` | PNG `2048×1187` | Authentication/onboarding | Onboarding Step 2 — Meeting preferences (unlimited free transcripts, join/recap rules, Fred call preview) |
| 04 | `download (3).png` | `REFERENCE IMAGES/download (3).png` | PNG `2048×1182` | Authentication/onboarding | Onboarding Step 3a — 12 role selection chips + Marketing Sync preview |
| 05 | `download (4).png` | `REFERENCE IMAGES/download (4).png` | PNG `2048×1182` | Alternative application state | Onboarding Step 3b — Inline role-specific job title chips |
| 06 | `download (5).png` | `REFERENCE IMAGES/download (5).png` | PNG `2048×1182` | Authentication/onboarding | Onboarding Step 4 — Optional 7-day trial intro with top-right `X` free exit |
| 07 | `download (6).png` | `REFERENCE IMAGES/download (6).png` | PNG `2048×1198` | Authentication/onboarding | Stripe payment card screen — **INTENTIONALLY EXCLUDED** (Free-Plan Guarantee) |
| 08 | `download (7).png` | `REFERENCE IMAGES/download (7).png` | PNG `2048×1182` | Authentication/onboarding | Onboarding Step 5 — Connect your tools (Gmail, Slack, Skip + Daily Brief preview) |
| 09 | `download (8).png` | `REFERENCE IMAGES/download (8).png` | PNG `2048×1182` | Dashboard | Main 2026 Home Dashboard (IconRail, Sidebar, AskFred composer, 4 quick cards, Personal Assistant banner, `Get started · 0/7`) |
| 10 | `download (9).png` | `REFERENCE IMAGES/download (9).png` | PNG `2048×1182` | Marketing/landing page | Marketing sticky light nav + Integrations Wall showcase |
| 11 | `download (10).png` | `REFERENCE IMAGES/download (10).png` | PNG `2048×1182` | Marketing/landing page | Marketing Enterprise Security emerald section + Testimonials |
| 12 | `download (11).png` | `REFERENCE IMAGES/download (11).png` | PNG `2048×1182` | Marketing/landing page | Marketing two-column FAQ (11 questions) |
| 13 | `download (12).png` | `REFERENCE IMAGES/download (12).png` | PNG `2048×1182` | Marketing/landing page | Marketing `"Work, Handled."` CTA + upper dark footer |
| 14 | `download (13).png` | `REFERENCE IMAGES/download (13).png` | PNG `2048×1182` | Marketing/landing page | Marketing full 5-column dark footer (QR, language bar, legal) |

---

## 3. Group B — Dashboard & Feature Screenshots (`REFERENCE IMAGES/DASHBOARD/`, 39 Images)

| # | Filename | Format & Size | Classification | Screen / Subject |
| :---: | :--- | :---: | :--- | :--- |
| 15 | `app.fireflies.ai_settings_team_meeting-recording.png` | PNG `1438×1768` | Settings | Team Settings — Meeting Recording (tall narrow layout) |
| 16 | `fireflies.ai_.png` | PNG `1438×16384` | Marketing/landing page | Full-page Fireflies marketing landing page composite |
| 17 | `screenshot-2026-12-12-133157.png` | PNG `2546×1470` | Dashboard | Home Dashboard (`New Chat` / AskFred + 4 quick cards + Personal Assistant) |
| 18 | `screenshot-2026-12-12-133230.png` | PNG `2546×1470` | Assistant | Daily Brief main view |
| 19 | `screenshot-2026-12-12-133242.png` | PNG `2546×1470` | Alternative application state | Daily Brief — Composer Tools/Connectors popover open |
| 20 | `screenshot-2026-12-12-133310.png` | PNG `2546×1470` | Assistant | Meeting Prep view + right meeting selector |
| 21 | `screenshot-2026-12-12-133323.png` | PNG `2531×1457` | Dashboard | Scheduler — Claim Your Booking Link |
| 22 | `screenshot-2026-12-12-133353.png` | PNG `1335×1463` | Alternative application state | 2-Column Account & Profile Popover menu |
| 23 | `screenshot-2026-12-12-133415.png` | PNG `2546×1470` | Dashboard | Task Manager (`My Tasks \| All Tasks`, Group by, inline `+ New Task`, bottom composer) |
| 24 | `screenshot-2026-12-12-133433.png` | PNG `2546×1470` | Assistant | Email Assistant |
| 25 | `screenshot-2026-12-12-133443.png` | PNG `2546×1470` | Assistant | Slack Assistant |
| 26 | `screenshot-2026-12-12-133455.png` | PNG `2546×1470` | Alternative application state | Invite Your Teammates modal dialog |
| 27 | `screenshot-2026-12-12-133522.png` | PNG `2546×1470` | Integration | Integrations — Discover (featured banner, category chips, 3-col grid) |
| 28 | `screenshot-2026-12-12-133534.png` | PNG `2546×1470` | Alternative application state | Integrations — Discover (scrolled 3-col grid) |
| 29 | `screenshot-2026-12-12-133548.png` | PNG `2546×1470` | Alternative application state | Integrations — Connected tab |
| 30 | `screenshot-2026-12-12-133559.png` | PNG `2546×1470` | Settings | Personal Settings — Recording & Privacy (top) |
| 31 | `screenshot-2026-12-12-133607.png` | PNG `2546×1470` | Alternative application state | Personal Settings — Recording & Privacy (scrolled: clip alerts, rules, bot name) |
| 32 | `screenshot-2026-12-12-133616.png` | PNG `2546×1470` | Settings | Personal Settings — Compliance Notification |
| 33 | `screenshot-2026-12-12-133626.png` | PNG `1033×320` | Alternative application state | Settings — Assistants flyout (`Email Assistant`, `Slack Assistant`) |
| 34 | `screenshot-2026-12-12-133638.png` | PNG `3819×2205` | Settings | Personal Settings — AI Settings (AI Skills access, Topic Tracker, Custom vocab, Summary template) |
| 35 | `screenshot-2026-12-12-133651.png` | PNG `2546×1470` | Settings | Personal Settings — Knowledge Base |
| 36 | `screenshot-2026-12-12-133704.png` | PNG `2546×1470` | Settings | Personal Settings — MCP & API |
| 37 | `screenshot-2026-12-12-133714.png` | PNG `2546×1470` | Settings | Personal Settings — Cookies & Privacy |
| 38 | `screenshot-2026-12-12-133728.png` | PNG `2546×1470` | Settings | Team Settings — Recording & Privacy (top) |
| 39 | `screenshot-2026-12-12-133736.png` | PNG `2546×1470` | Alternative application state | Team Settings — Recording & Privacy (scrolled) |
| 40 | `screenshot-2026-12-12-133745.png` | PNG `2546×1470` | Settings | Team Settings — Compliance Notification |
| 41 | `screenshot-2026-12-12-133829.png` | PNG `2546×1470` | Settings | Team Settings — Rules Engine |
| 42 | `screenshot-2026-12-12-133836.png` | PNG `2546×1470` | Settings | Team Settings — Teammates and Groups |
| 43 | `screenshot-2026-12-12-133855.png` | PNG `2546×1470` | Meeting library | Meetings — My Meetings (Notebook channels + table + right Ask Fred panel) |
| 44 | `screenshot-2026-12-12-133907.png` | PNG `2546×1470` | Meeting library | Meetings — Voice Agent Meetings channel view |
| 45 | `screenshot-2026-12-12-133956.png` | PNG `2546×1470` | Meeting library | Meetings — Uploads channel view |
| 46 | `screenshot-2026-12-12-134008.png` | PNG `2546×1470` | Alternative application state | Scheduler — Claim Your Booking Link (duplicate state of #21) |
| 47 | `screenshot-2026-12-12-134017.png` | PNG `2546×1470` | Dashboard | AI Skills — Discover (master-detail, category filter, toggle, `+ Create Skill`) |
| 48 | `screenshot-2026-12-12-134031.png` | PNG `2546×1470` | Alternative application state | AI Skills — Active Skill enabled state & categories |
| 49 | `screenshot-2026-12-12-134043.png` | PNG `2546×1470` | Dashboard | Analytics — Deal Intelligence & Team Analytics |
| 50 | `screenshot-2026-12-12-134059.png` | PNG `2546×1470` | Assistant | Voice Agents — Prompt builder, templates & agent list |
| 51 | `screenshot-2026-12-12-134113.png` | PNG `2546×1470` | Settings | Plan Comparison (`Free`, `Pro`, `Business`, `Enterprise` — Monthly/Annual) |
| 52 | `screenshot-2026-12-12-134133.png` | PNG `899×1129` | Alternative application state | Notifications Drawer (`All`, `Updates`, `Auto-Fill`, `Status NEW`, `Unread`) |
| 53 | `screenshot-2026-12-12-134143.png` | PNG `1762×386` | Alternative application state | Global Search overlay bar |

---

## 4. Group C — Embedded Reference Assets (`REFERENCE IMAGES/Plan meeting transcription app_files/`, 25 Images)

| # | Filename (prefix) | Format & Bytes | Classification | Role & Contribution |
| :---: | :--- | :---: | :--- | :--- |
| 54 | `_89npkk9u...` | JPEG `62,596B` | Marketing/landing page | Marketing Hero (`"The #1 AI Notetaker For Your Meetings"`) — **Used on `/`** |
| 55 | `IVoHgax4U...` | JPEG `61,713B` | Marketing/landing page | `"Supercharge your meetings with Fireflies apps"` showcase — **Used on `/`** |
| 56 | `B8_w6Ui-u...` | JPEG `23,905B` | Integration | Dark Slack Assistant toggle card — **Used in Onboarding & `/integrations/slack`** |
| 57 | `WOnXhX9DY...` | JPEG `116,951B` | Meeting intelligence | 3-column Meeting Detail (`Smart Search`, `AI Summary`, `Transcript`, pink playback bar) — **Core IA for `/meetings/[id]`** |
| 58 | `LLBu1pgw5...` | JPEG `75,627B` | Meeting intelligence | 3-column Meeting Detail alternate state (Sentiment & Speakers WPM) — **Core IA for `/meetings/[id]`** |
| 59 | `Gr69ih_Sy...` | JPEG `92,068B` | Meeting intelligence | Meeting Detail summary/transcript state — **Core IA for `/meetings/[id]`** |
| 60 | `h_SCBijW9...` | JPEG `58,580B` | Meeting library | Channel-filtered Meetings Library table — **Core IA for `/meetings`** |
| 61 | `dQRZ9Md-j...` | JPEG `67,989B` | Deprecated/legacy interface | Legacy light Fireflies UI — superseded by 2026 dark Group A/B PNGs |
| 62 | `fCErwhZ_0...` | JPEG `48,605B` | Deprecated/legacy interface | Legacy light Fireflies UI — superseded |
| 63 | `mKtungniN...` | JPEG `70,470B` | Deprecated/legacy interface | Legacy light Fireflies UI — superseded |
| 64 | `liICsaqmA...` | JPEG `99,615B` | Deprecated/legacy interface | Legacy light Fireflies UI — superseded |
| 65 | `yzM85iIVu...` | JPEG `45,449B` | Unrelated third-party asset | Generic/3rd-party UI reference — intentionally not implemented |
| 66 | `2hSgWjnW7...` | JPEG `74,068B` | Unrelated third-party asset | Generic/3rd-party UI reference (`DrDroid`/`Untitled UI`) — intentionally not implemented |
| 67 | `ciVSmNV-S...` | JPEG `55,257B` | Unrelated third-party asset | Generic/3rd-party UI reference — intentionally not implemented |
| 68–78 | `favicons`, `favicons(1)`, `favicons(2)`, `te.png`, `-xdMQ...`, `C6BZO...`, `JHv2k...`, `lYAe4...`, `mhHAc...`, `Y7GMf...`, `YAnXZ...` (11 files) | PNG/JPEG `514B–25KB` | Icon/logo | Third-party tool icons & favicons (Gmail, Calendar, Zoom, Slack, Fireflies `F`, FastAPI) — visual references only |

> **Additional User-Supplied Reference Images (Chat Uploads):**
> - Official brand mark (`brand-mark.webp`) — converted losslessly to `frontend/public/brand/brand-mark.webp` & `frontend/src/app/icon.png`.
> - Get Started reward panel (`Complete tasks and earn AI credits`, 0–70 pts, 7-segment progress bar, 7 activities) — implemented in `GetStartedChecklist.tsx`.
