# Marketing Navigation Destination Audit

Audit of all navigation links in `frontend/src/components/marketing/MarketingHeader.tsx` and `frontend/src/components/marketing/MarketingFooter.tsx`.

## Core Rule
Public marketing navigation (Product, Solutions, Integration, Resources, Enterprise, Pricing) must **never** fall back to `/dashboard` or redirect visitors into authenticated workspace routes (`/meetings`, `/ai-skills`, `/voice-agents`, `/integrations`, `/settings`, `/meeting-prep`, `/meetings/import`). The only header action intended to open the authenticated application workspace is **Open App** (`/dashboard`).

---

## 1. Product Mega Menu (16 Items)

| Column | Item | Badge | Previous Destination | Issue | Corrected Destination | Page Type |
|---|---|---|---|---|---|---|
| CAPTURE | AI Notetaker | — | `/meetings` | Workspace route leak | `/product/ai-notetaker` | Dedicated marketing page |
| CAPTURE | Fireflies Talk | — | `/product/talk` | OK | `/product/talk` | Reference-backed marketing page |
| CAPTURE | Fireflies Clips | — | `/product/clips` | OK | `/product/clips` | Reference-backed marketing page |
| CAPTURE | Fireflies FLY | `Preview` | `/meetings/import` | Workspace route leak | `/product/fly` | Dedicated product-preview page |
| AI ASSISTANTS | Personal Assistant | — | `/product/personal-assistant` | OK | `/product/personal-assistant` | Reference-backed marketing page |
| AI ASSISTANTS | Email Assistant | — | `/product/email-assistant` | OK | `/product/email-assistant` | Reference-backed marketing page |
| AI ASSISTANTS | Slack Assistant | — | `/product/slack-assistant` | OK | `/product/slack-assistant` | Reference-backed marketing page |
| AI ASSISTANTS | Live Assist | — | `/meeting-prep` | Workspace route leak | `/product/live-assist` | Dedicated marketing page |
| AUTOMATION | FredBots | — | `/ai-skills` | Workspace route leak | `/product/fredbots` | Dedicated marketing page |
| AUTOMATION | AskFred | — | `/dashboard` | **Dashboard fallback leak** | `/product/askfred` | Dedicated marketing page |
| AUTOMATION | Voice Agents | — | `/voice-agents` | Workspace route leak | `/product/voice-agents` | Dedicated marketing page |
| AUTOMATION | Scheduler | — | `/product/scheduler` | OK | `/product/scheduler` | Reference-backed marketing page |
| AUTOMATION | Integrations | — | `/integrations` | Workspace route leak | `/product/integrations` | Dedicated marketing integrations hub |
| PLATFORMS | Desktop App | `Preview` | `/product/talk` | Generic reuse instead of dedicated preview | `/product/desktop-app` | Dedicated product-preview page |
| PLATFORMS | Mobile | `Preview` | `/product/talk` | Generic reuse instead of dedicated preview | `/product/mobile` | Dedicated product-preview page |
| PLATFORMS | Chrome Extension | `Preview` | `/product/clips` | Generic reuse instead of dedicated preview | `/product/chrome-extension` | Dedicated product-preview page |

---

## 2. Solutions Mega Menu (10 Items)

| Item | Previous Destination | Issue | Corrected Destination |
|---|---|---|---|
| Sales | `/solutions/sales` | OK | `/solutions/sales` |
| Marketing | `/solutions/marketing` | OK | `/solutions/marketing` |
| Venture Capital | `/solutions/sales#roles` | OK (marketing section) | `/solutions/sales#roles` |
| Finance | `/solutions/sales#pricing` | OK (marketing section) | `/solutions/sales#pricing` |
| Podcasting | `/meetings` | Workspace route leak | `/product/ai-notetaker#use-cases` |
| Recruiting | `/product/personal-assistant#teams` | OK (marketing section) | `/product/personal-assistant#teams` |
| Product & User-Research | `/solutions/marketing#analytics` | OK (marketing section) | `/solutions/marketing#analytics` |
| Engineering | `/ai-skills` | Workspace route leak | `/product/fredbots#engineering` |
| Healthcare | `/#security` | OK (marketing section) | `/#security` |
| Real Estate | `/product/scheduler` | OK (marketing page) | `/product/scheduler` |

---

## 3. Integration Mega Menu (10 Items)

| Item | Previous Destination | Issue | Corrected Destination |
|---|---|---|---|
| Video Conferencing | `/integrations/zoom` | Workspace route leak | `/product/integrations?category=Video+Conferencing` |
| Calendar | `/integrations/google-calendar` | Workspace route leak | `/product/integrations?category=Calendar` |
| Collaboration | `/integrations/slack` | Workspace route leak | `/product/integrations?category=Collaboration` |
| CRM | `/integrations/hubspot` | Workspace route leak | `/product/integrations?category=CRM` |
| Storage | `/integrations` | Workspace route leak | `/product/integrations?category=Storage` |
| Dialers | `/integrations` | Workspace route leak | `/product/integrations?category=Dialers` |
| Audio Recording | `/meetings/import` | Workspace route leak | `/product/integrations?category=Audio+Recording` |
| Project Management | `/integrations/linear` | Workspace route leak | `/product/integrations?category=Project+Management` |
| Notes | `/integrations/notion` | Workspace route leak | `/product/integrations?category=Notes` |
| Zapier and API | `/settings` | Workspace route leak | `/product/integrations?category=Zapier+and+API` |

---

## 4. Top-Level Header & Resources Actions

| Item | Previous Destination | Corrected Destination | Notes |
|---|---|---|---|
| Resources → FAQ | `/#faq` | `/#faq` | Marketing section |
| Resources → Trust & Security | `/#security` | `/#security` | Marketing section |
| Resources → Try Free Demo | `/auth/signup` | `/auth/signup` | Signup/onboarding flow |
| Enterprise | `/#security` | `/#security` | Marketing section |
| Pricing | `/plan` | `/solutions/sales#pricing` | Keeps visitor in public marketing shell |
| Request Demo | Modal | Modal (`POST /api/v1/demo-requests`) | Persisted in SQLite |
| **Open App** | `/dashboard` | `/dashboard` | **Sole header CTA opening workspace** |

---

## 5. Reference Availability Note
Full-page screenshots in `Doc1.docx` cover Slack Assistant, Fireflies Talk, Fireflies Clips, Scheduler, Personal Assistant, Email Assistant, Sales Solution, and Marketing Solution. No separate full-page screenshots were supplied for `Fireflies FLY`, `Desktop App`, `Mobile`, `Chrome Extension`, `AI Notetaker`, `Live Assist`, `FredBots`, `AskFred`, `Voice Agents`, or the public `Integrations` hub; those pages are implemented as coherent, product-specific Fireflies marketing/preview pages using the shared visual system without claiming to be pixel clones of unreferenced screenshots.
