# Screenshot-to-Component Traceability Matrix

> **Reference Preservation Rule:** All 39 image assets in `REFERENCE IMAGES/` are strictly read-only and must never be modified or deleted.

## 1. Group A — Primary 2026 Fireflies Screenshots (`REFERENCE IMAGES\`)

| # | File | Dimensions | Ratio | Screen / Section | Target Route | Primary Components | Status / Rule |
| :---: | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| 1 | `download (1).png` | `2048×1191` | `1.720` | Authentication | `/auth/login`, `/auth/signup` | `AuthSplitCard`, `DemoOAuthButtons`, `SSODemoDialog`, `AuthPreviewStage` | Phase 2 (Demo Auth clearly labeled) |
| 2 | `download.png` | `2048×1187` | `1.725` | Onboarding Step 1 (9 Features incl. `Fireflies Fly`) | `/onboarding` | `OnboardingSplitLayout`, `FeatureGrid9`, `DynamicShowcaseStage`, `FredMascot` | Phase 2 (Dynamic right preview) |
| 3 | `download (2).png` | `2048×1187` | `1.725` | Onboarding Step 2 (Meeting Settings) | `/onboarding` | `MeetingSettingsForm`, `LiveCallFredPreview` | Phase 2 |
| 4 | `download (3).png` | `2048×1182` | `1.733` | Onboarding Step 3a (Role Selection) | `/onboarding` | `RoleTitleStep` (12 chips), `MarketingSyncPreviewCard` | Phase 2 |
| 5 | `download (4).png` | `2048×1182` | `1.733` | Onboarding Step 3b (Inline Job Title) | `/onboarding` | `RoleTitleStep` (collapsed role select + title chips) | Phase 2 (Alternative state of Step 3) |
| 6 | `download (5).png` | `2048×1182` | `1.733` | Onboarding Step 4 (Optional 7-Day Trial Intro) | `/onboarding` | `OptionalTrialStep` (top-right `X` + `"Continue with Free Plan"`), `WorkflowPillsPreview` | Phase 2 (Free-Plan-safe adaptation) |
| 7 | `download (6).png` | `2048×1198` | `1.710` | Stripe Payment Card Screen | — | — | **EXCLUDED BY DIRECTIVE** |
| 8 | `download (7).png` | `2048×1182` | `1.733` | Onboarding Step 5 (Connect Tools) | `/onboarding` | `ConnectToolsStep` (Gmail, Slack, `Skip`), `DailyBriefPreviewCard` | Phase 2 (Demo Connections labeled) |
| 9 | `download (8).png` | `2048×1182` | `1.733` | Main Application Dashboard | `/dashboard` | `PromoTopBar`, `IconRail44`, `WorkspaceSidebar220`, `WorkspaceHeader`, `AskFredComposer`, `QuickActionCards4`, `PersonalAssistantBanner`, `GetStartedChecklistPill` | Phase 3 |
| 10 | `download (9).png` | `2048×1182` | `1.733` | Marketing: Sticky Nav + Integrations Wall | `/` | `SchedulerAnnouncementBar`, `MarketingLightNav`, `IntegrationsWallShowcase` | Phase 2 |
| 11 | `download (10).png` | `2048×1182` | `1.733` | Marketing: Security + Testimonials | `/` | `SecurityEmeraldSection`, `TestimonialsCarousel` | Phase 2 |
| 12 | `download (11).png` | `2048×1182` | `1.733` | Marketing: FAQ (11 Questions) | `/` | `FAQAccordion` | Phase 2 |
| 13 | `download (12).png` | `2048×1182` | `1.733` | Marketing: `"Work, Handled."` CTA + Upper Footer | `/` | `WorkHandledCTA`, `DarkMultiColFooter` | Phase 2 |
| 14 | `download (13).png` | `2048×1182` | `1.733` | Marketing: Full Dark Footer | `/` | `DarkMultiColFooter` (5 cols, QR, language bar) | Phase 2 |

## 2. Group B — Supplementary Embedded Assets (`Plan meeting transcription app_files\`)

| Asset(s) | Dimensions | Role in Reconstruction |
| :--- | :---: | :--- |
| `_89npk...` | `1529×860` | Marketing Hero (`"The #1 AI Notetaker For Your Meetings"`) above `download (9).png`. |
| `IVoHg...` | `2000×827` | Secondary `"Supercharge your meetings with Fireflies apps"` showcase band. |
| `B8_w6...` | `744×744` | Dark `Slack Assistant` toggle card reference for dynamic preview & `/integrations/slack`. |
| `WOnXh...`, `LLBu1...`, `Gr69i...` | `1530×860`, `1338×860`, `1241×772` | Functional IA for **3-Column Meeting Detail** (`Smart Search` / `AI Filters` / `Heuristic Sentiment` / `Speakers WPM & Talk-Time`, `AI Summary`, `Transcript`, pink playback bar), restyled to **2026 Dark Workspace Theme** in Phase 5. |
| `h_SCB...` | `1529×860` | Functional IA for channel-filtered **Meetings Library**, restyled to **2026 Dark Workspace Theme** in Phase 5. |
| `dQRZ9...`, `fCErw...`, `mKtun...`, `liICs...` | Various | Legacy light Fireflies UI (superseded by Group A dark PNGs). |
| `yzM85...`, `2hSgW...`, `ciVSm...` | Various | Generic/3rd-party inspiration (`DrDroid`, `Untitled UI`); superseded by Group A Fireflies PNGs. |
| Brand icons & favicons (11 files) | `32×32`–`1400×788` | Visual references for Fireflies `F`, Gmail, Calendar, Zoom, Slack, FastAPI icons. |

## 3. Responsive Note
No portrait/mobile reference screenshots exist in the 39 assets. Responsive tablet (`768px`) and mobile (`375px`) adaptations are implemented as `[Implementation Decision]` (stacked onboarding panes, slide-over workspace drawer, tabbed mobile meeting detail).
