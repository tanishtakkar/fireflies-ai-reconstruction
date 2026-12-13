import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  negotiateLocale,
  normalizeLocale,
  type AppLocale,
} from "./config";
import { loadMessages } from "./messages";

export async function resolveServerLocale(): Promise<AppLocale> {
  try {
    const cookieStore = await cookies();
    const fromCookie = normalizeLocale(cookieStore.get(LOCALE_COOKIE)?.value);
    if (fromCookie) return fromCookie;
  } catch {
    // Static generation fallback
  }

  try {
    const headerStore = await headers();
    const fromHeader = negotiateLocale(headerStore.get("accept-language"));
    if (fromHeader) return fromHeader;
  } catch {
    // Static generation fallback
  }

  return DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const locale = await resolveServerLocale();
  const messages = await loadMessages(locale);
  return {
    locale,
    messages,
  };
});
