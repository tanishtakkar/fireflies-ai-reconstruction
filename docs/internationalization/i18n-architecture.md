# Internationalization (i18n) Architecture

## 1. Supported Languages & Reference Source

The supported-language set is derived directly from the original Fireflies.ai reference footer language bar (`REFERENCE IMAGES/download (13).png`):

| Locale Code | Native Display Name | English Name | Direction | Intl Tag |
| :--- | :--- | :--- | :--- | :--- |
| `en` (default) | English | English | LTR | `en-US` |
| `es` | Español | Spanish | LTR | `es-ES` |
| `de` | Deutsch | German | LTR | `de-DE` |
| `fr` | Français | French | LTR | `fr-FR` |
| `pt-BR` | Português (BR) | Portuguese (Brazil) | LTR | `pt-BR` |

English (`en`) is the default and guaranteed fallback language for all missing keys or unsupported locale codes.

## 2. Frontend Architecture (`next-intl`)

- **Central Configuration:** `frontend/src/i18n/config.ts` defines `LOCALES`, `LOCALE_META`, `normalizeLocale()`, and RFC-compliant `negotiateLocale()` for `Accept-Language` headers.
- **Server Request Config:** `frontend/src/i18n/request.ts` resolves the initial request locale on the server using the `NEXT_LOCALE` cookie and `Accept-Language` header, then loads only the active locale's JSON dictionary (deep-merged onto `en.json` for zero missing-key crashes).
- **Root Layout Integration:** `frontend/src/app/layout.tsx` sets `<html lang={locale} dir={dir}>` and passes `initialLocale` + `initialMessages` into `LocaleProvider`, preventing hydration mismatches.
- **Dynamic Client Switching:** `frontend/src/i18n/LocaleContext.tsx` wraps `NextIntlClientProvider` and dynamically imports only the newly selected locale dictionary on demand (`import("./dictionaries/${locale}.json")`), avoiding loading all five dictionaries eagerly.
- **Preserved Routing:** Existing Next.js App Router URLs (`/`, `/auth/login`, `/dashboard`, `/meetings`, `/product/*`, `/solutions/*`) and `middleware.ts` authentication guards remain intact without breaking deep links or query parameters.

## 3. Language Preference Resolution & Persistence

1. Explicit user selection stored in the non-sensitive `NEXT_LOCALE` cookie (1-year `SameSite=Lax`) and `ff_ui_locale` in `localStorage`.
2. Authenticated workspace persisted preference (`meeting_prefs.uiLocale` via `GET/PATCH /api/v1/settings` in SQLite).
3. Browser `Accept-Language` header negotiation for first-time visitors.
4. English (`en`) fallback.

Switching languages updates the UI in place without logging the user out, resetting form inputs, or clearing active chat conversations.

## 4. Backend & AI Internationalization

- **Locale Utility (`backend/app/core/i18n.py`):** Resolves `Accept-Language` headers to supported locales and provides localized messages for standard error codes (`VALIDATION_ERROR`, `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `CONFLICT`, `RATE_LIMITED`, `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`) while keeping machine-readable `error.code` values stable.
- **CORS:** `Accept-Language` is explicitly permitted in `CORSMiddleware` (`backend/app/main.py`), and `frontend/src/lib/api-client.ts` attaches `Accept-Language: <activeLocale>` automatically on all API requests.
- **Public Support Chat Widget:** Sends `locale` and `Accept-Language` to `POST /api/v1/public/support/chat`. `PublicSupportService` instructs the model to reply in the active language while remaining strictly isolated from private workspace tools and data.
- **Authenticated AskFred:** `ChatStreamMessageRequest` accepts optional `locale` (with `Accept-Language` fallback). `ConversationService.stream_message` appends a language instruction via `build_locale_ai_instruction(locale)` without weakening security boundaries or modifying stored meeting transcripts.

## 5. Date, Time & Number Formatting

`frontend/src/lib/formatters.ts` uses standard `Intl.DateTimeFormat`, `Intl.NumberFormat`, and `Intl.RelativeTimeFormat` driven by `LOCALE_META[locale].intlLocale`, keeping stored UTC ISO timestamps and raw numeric values unchanged.

## 6. Right-to-Left (RTL) Strategy

All five reference-listed languages (`en`, `es`, `de`, `fr`, `pt-BR`) are LTR. `LocaleMeta.dir` and `<html dir={dir}>` are wired end-to-end so adding an RTL locale in the future automatically updates document direction.

## 7. Translation Glossary & Known Limitations

- **Preserved Brand & Technical Terms:** `Fireflies.ai`, `AskFred`, `Fred`, `API`, `SQLite`, `URL`, `AI`, `SSO`, `CRM`, `ATS`, `OAuth`.
- **Review Status:** All non-English translations (`es`, `de`, `fr`, `pt-BR`) were authored programmatically and have **not** yet undergone native-speaker human linguistic review. See `docs/internationalization/translation-coverage.md` for honest per-section coverage status.
