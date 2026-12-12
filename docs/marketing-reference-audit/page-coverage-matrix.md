# Marketing Website — Page Coverage Matrix

Classification Legend:
- **A — Full Reference Page**: Dedicated full-page reference exists in `Doc1.docx` or `REFERENCE IMAGES/`. Reconstructed section-by-section.
- **B — Workspace-Backed Product Destination**: Directly backed by an existing live workspace route in our full-stack app; marketing header links cleanly to the live workspace experience or dedicated landing view.
- **C — Reference-Aligned Hub / Section Destination**: Mapped to an anchor section on `/` or `/integrations` or dedicated compact overview without inventing unsupported claims.

## 1. Core Marketing Routes

| Route | Title | Class | Reference Source | Implementation Group |
|---|---|---|---|---|
| `/` | Fireflies.ai Main Homepage | A | `Untitled.png`, `download (9)–(13).png` | Group A |
| `/product/talk` | Fireflies Talk | A | `Doc1.docx` → `image2.png` | Group B |
| `/product/clips` | Fireflies Clips | A | `Doc1.docx` → `image3.png` | Group B |
| `/product/slack-assistant` | Fireflies AI Slack Assistant | A | `Doc1.docx` → `image1.png` | Group C |
| `/product/personal-assistant` | Fireflies Personal Assistant | A | `Doc1.docx` → `image5.png` | Group C |
| `/product/email-assistant` | Fireflies AI Email Assistant | A | `Doc1.docx` → `image6.png` | Group C |
| `/product/scheduler` | Fireflies Scheduler | A | `Doc1.docx` → `image4.png` | Group D |
| `/solutions/sales` | Fireflies for Sales | A | `Doc1.docx` → `image7.png` | Group D |
| `/solutions/marketing` | Fireflies for Marketing | A | `Doc1.docx` → `image8.png` | Group D |

## 2. Mega-Navigation Destination Mapping (Zero Broken Links, Zero Workspace Collisions)

### Product Mega Menu (16 items)
| Item | Column | Route | Class |
|---|---|---|---|
| AI Notetaker | CAPTURE | `/meetings` | B |
| Fireflies Talk | CAPTURE | `/product/talk` | A |
| Fireflies Clips | CAPTURE | `/product/clips` | A |
| Fireflies FLY | CAPTURE | `/meetings/import` | B |
| Personal Assistant | AI ASSISTANTS | `/product/personal-assistant` | A |
| Email Assistant | AI ASSISTANTS | `/product/email-assistant` | A |
| Slack Assistant | AI ASSISTANTS | `/product/slack-assistant` | A |
| Live Assist | AI ASSISTANTS | `/meeting-prep` | B |
| FredBots | AUTOMATION | `/ai-skills` | B |
| AskFred | AUTOMATION | `/dashboard` | B |
| Voice Agents | AUTOMATION | `/voice-agents` | B |
| Scheduler | AUTOMATION | `/product/scheduler` | A |
| Integrations | AUTOMATION | `/integrations` | B |
| Desktop App | PLATFORMS | `/product/talk` | C |
| Mobile | PLATFORMS | `/product/talk` | C |
| Chrome Extension | PLATFORMS | `/product/clips` | C |

### Solutions Mega Menu (10 items)
| Item | Route | Class |
|---|---|---|
| Sales | `/solutions/sales` | A |
| Marketing | `/solutions/marketing` | A |
| Venture Capital | `/solutions/sales#roles` | C |
| Finance | `/solutions/sales#pricing` | C |
| Podcasting | `/meetings` | B |
| Recruiting | `/product/personal-assistant#teams` | C |
| Product & User-Research | `/solutions/marketing#analytics` | C |
| Engineering | `/ai-skills` | B |
| Healthcare | `/#security` | C |
| Real Estate | `/product/scheduler` | C |

### Integration Mega Menu (10 items)
All 10 categories (`Video Conferencing`, `Calendar`, `Collaboration`, `CRM`, `Storage`, `Dialers`, `Audio Recording`, `Project Management`, `Notes`, `Zapier and API`) route to `/integrations` with appropriate category query/anchor or `#integrations` on `/`.

## 3. Route Namespace Safety Guarantee
All public marketing product & solution pages live under `/product/*` and `/solutions/*`. Authenticated workspace pages under `frontend/src/app/(workspace)/` (`/dashboard`, `/meetings`, `/tasks`, `/daily-brief`, `/meeting-prep`, `/scheduler`, `/email-assistant`, `/slack-assistant`, `/ai-skills`, `/voice-agents`, `/integrations`, `/settings`, `/analytics`, `/plan`) remain 100% untouched with zero route collisions.
