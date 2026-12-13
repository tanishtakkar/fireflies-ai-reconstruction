# Translation Coverage Report

**Verification Command:** `cd frontend && node scripts/check-i18n.mjs`  
**Dictionary Key Parity:** `179 / 179` keys present across all 5 locales (`en`, `es`, `de`, `fr`, `pt-BR`).

> **Honesty Disclosure:** Non-English translations (`es`, `de`, `fr`, `pt-BR`) were generated programmatically without native-speaker editorial review. All non-English locales therefore carry **Requires human review**.

## Section-by-Section Coverage Matrix

| Application Section | `en` | `es` | `de` | `fr` | `pt-BR` | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Marketing Header & Navigation | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Top nav links, CTAs, compact language selector |
| Marketing Hero | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Headline, rotating categories, primary CTAs |
| Homepage Feature Sections (`Fred Finds Answers`, `Integrations`, `Security`, `Testimonials`, `Footer`) | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Headings, subtitles, 6 integration categories, footer language bar |
| Public Support Chat Widget | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Header, status, welcome messages, suggested chips, composer, legal footer, live AI locale replies |
| Authentication (`/auth/login`, `/auth/signup`) | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Heading, Google/Microsoft/Apple buttons, SSO link, top-right language selector |
| Workspace Shell (`WorkspaceSidebar`, `WorkspaceHeader`, `Settings`) | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Sidebar navigation, global header selector, Settings interface language panel, backend sync |
| Backend API Errors & AI Responses (`AskFred` + Public Support) | Complete | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | Complete (Requires human review) | `Accept-Language` error messages + AI system-prompt locale guidance; transcripts preserved verbatim |
| Deep Sub-pages (`/product/*`, `/solutions/*`, `/onboarding`, `/meetings`, `/ai-skills`, `/voice-agents`, `/scheduler`, `/daily-brief`) | Complete | Partial (Requires human review) | Partial (Requires human review) | Partial (Requires human review) | Partial (Requires human review) | Shared shell, header, footer, chat widget, and date/number formatters are localized; long-form sub-page body copy and some inner modal labels remain in English fallback and are queued for full extraction |

## Fallback Behavior

Any untranslated key or sub-page copy safely falls back to English (`en`) via `deepMergeFallback()` in `frontend/src/i18n/messages.ts`. No raw translation keys are displayed to users.
