/**
 * Centralized locale configuration.
 *
 * The supported-language list is derived from the original Fireflies reference
 * footer language bar (`REFERENCE IMAGES/download (13).png`):
 *   English · Español · Deutsch · Français · Português (BR)
 *
 * All five languages are left-to-right. English is the default and fallback.
 */
export const LOCALES = ["en", "es", "de", "fr", "pt-BR"] as const;

export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";

/** Non-sensitive preference cookie (no credentials) read by the server on each request. */
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export interface LocaleMeta {
  code: AppLocale;
  /** Native display name shown in selectors. */
  nativeName: string;
  /** English display name (used for accessibility hints and AI prompts). */
  englishName: string;
  /** Region variant label where applicable. */
  region?: string;
  /** BCP-47 tag for Intl formatting APIs. */
  intlLocale: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_META: Record<AppLocale, LocaleMeta> = {
  en: { code: "en", nativeName: "English", englishName: "English", intlLocale: "en-US", dir: "ltr" },
  es: { code: "es", nativeName: "Español", englishName: "Spanish", intlLocale: "es-ES", dir: "ltr" },
  de: { code: "de", nativeName: "Deutsch", englishName: "German", intlLocale: "de-DE", dir: "ltr" },
  fr: { code: "fr", nativeName: "Français", englishName: "French", intlLocale: "fr-FR", dir: "ltr" },
  "pt-BR": {
    code: "pt-BR",
    nativeName: "Português (BR)",
    englishName: "Portuguese (Brazil)",
    region: "BR",
    intlLocale: "pt-BR",
    dir: "ltr",
  },
};

export function isSupportedLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Map loosely formatted tags ("pt", "pt_br", "es-MX", "DE") onto a supported locale. */
export function normalizeLocale(value: string | null | undefined): AppLocale | null {
  if (!value) return null;
  const tag = value.trim().replace("_", "-");
  if (!tag) return null;
  const exact = LOCALES.find((l) => l.toLowerCase() === tag.toLowerCase());
  if (exact) return exact;
  const base = tag.split("-")[0]?.toLowerCase();
  if (base === "pt") return "pt-BR";
  const byBase = LOCALES.find((l) => l.toLowerCase() === base);
  return byBase ?? null;
}

/** Pick the best supported locale from an `Accept-Language` header (q-values respected). */
export function negotiateLocale(acceptLanguage: string | null | undefined): AppLocale | null {
  if (!acceptLanguage) return null;
  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { tag: tag ?? "", q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const entry of ranked) {
    const match = normalizeLocale(entry.tag);
    if (match) return match;
  }
  return null;
}
