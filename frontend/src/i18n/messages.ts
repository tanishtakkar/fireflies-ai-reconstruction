import { DEFAULT_LOCALE, isSupportedLocale, type AppLocale } from "./config";

export type MessageDictionary = Record<string, unknown>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Deep-merge locale messages over English fallback so missing keys never break UI. */
export function deepMergeFallback(
  fallback: MessageDictionary,
  override: MessageDictionary,
): MessageDictionary {
  const result: MessageDictionary = { ...fallback };
  for (const [key, val] of Object.entries(override)) {
    const baseVal = result[key];
    if (isPlainObject(baseVal) && isPlainObject(val)) {
      result[key] = deepMergeFallback(baseVal, val);
    } else if (val !== undefined && val !== "") {
      result[key] = val;
    }
  }
  return result;
}

const dictCache = new Map<AppLocale, MessageDictionary>();

async function importRawDictionary(locale: AppLocale): Promise<MessageDictionary> {
  switch (locale) {
    case "es":
      return (await import("./dictionaries/es.json")).default as MessageDictionary;
    case "de":
      return (await import("./dictionaries/de.json")).default as MessageDictionary;
    case "fr":
      return (await import("./dictionaries/fr.json")).default as MessageDictionary;
    case "pt-BR":
      return (await import("./dictionaries/pt-BR.json")).default as MessageDictionary;
    case "en":
    default:
      return (await import("./dictionaries/en.json")).default as MessageDictionary;
  }
}

export async function loadMessages(localeInput: string): Promise<MessageDictionary> {
  const locale: AppLocale = isSupportedLocale(localeInput) ? localeInput : DEFAULT_LOCALE;
  const cached = dictCache.get(locale);
  if (cached) return cached;

  const enDict = dictCache.get("en") ?? (await importRawDictionary("en"));
  dictCache.set("en", enDict);

  if (locale === "en") {
    return enDict;
  }

  try {
    const localized = await importRawDictionary(locale);
    const merged = deepMergeFallback(enDict, localized);
    dictCache.set(locale, merged);
    return merged;
  } catch {
    return enDict;
  }
}
