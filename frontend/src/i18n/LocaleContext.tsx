"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { NextIntlClientProvider } from "next-intl";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
  LOCALE_META,
  isSupportedLocale,
  normalizeLocale,
  type AppLocale,
  type LocaleMeta,
} from "./config";
import { loadMessages, type MessageDictionary } from "./messages";

interface LocaleContextValue {
  locale: AppLocale;
  meta: LocaleMeta;
  isSwitching: boolean;
  setLocale: (next: AppLocale, options?: { syncBackend?: boolean }) => Promise<void>;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readCookieLocale(): AppLocale | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${LOCALE_COOKIE}=`));
  if (!raw) return null;
  return normalizeLocale(decodeURIComponent(raw.split("=").slice(1).join("=")));
}

function writeCookieLocale(locale: AppLocale): void {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  try {
    window.localStorage.setItem("ff_ui_locale", locale);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function hasCsrfCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((row) => row.startsWith("ff_csrf="));
}

async function syncLocaleToWorkspaceSettings(locale: AppLocale): Promise<void> {
  if (!hasCsrfCookie()) return;
  try {
    const getRes = await fetch("/api/v1/settings", {
      credentials: "include",
      headers: { "Accept-Language": locale },
    });
    if (!getRes.ok) return;
    const current = (await getRes.json()) as {
      version?: number;
      meeting_prefs?: Record<string, string | boolOrNum | null>;
    };
    const version = current.version;
    if (typeof version !== "number") return;
    const csrfRow = document.cookie.split("; ").find((r) => r.startsWith("ff_csrf="));
    const csrf = csrfRow ? decodeURIComponent(csrfRow.split("=").slice(1).join("=")) : "";
    await fetch("/api/v1/settings", {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": locale,
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      },
      body: JSON.stringify({
        expected_version: version,
        meeting_prefs: {
          ...(current.meeting_prefs ?? {}),
          uiLocale: locale,
        },
      }),
    });
  } catch {
    // Non-blocking best-effort workspace persistence
  }
}

type boolOrNum = boolean | number;

export function LocaleProvider({
  initialLocale,
  initialMessages,
  children,
}: {
  initialLocale: AppLocale;
  initialMessages: MessageDictionary;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale);
  const [messages, setMessages] = useState<MessageDictionary>(initialMessages);
  const [isSwitching, setIsSwitching] = useState(false);

  const applyLocale = useCallback(
    async (next: AppLocale, options?: { syncBackend?: boolean; persistCookie?: boolean }) => {
      if (!isSupportedLocale(next)) return;
      const shouldPersist = options?.persistCookie !== false;
      const shouldSyncBackend = options?.syncBackend !== false;

      if (shouldPersist) {
        writeCookieLocale(next);
      }

      if (next === locale) {
        if (typeof document !== "undefined") {
          document.documentElement.lang = next;
          document.documentElement.dir = LOCALE_META[next].dir;
        }
        return;
      }

      setIsSwitching(true);
      try {
        const nextMessages = await loadMessages(next);
        setMessages(nextMessages);
        setLocaleState(next);
        if (typeof document !== "undefined") {
          document.documentElement.lang = next;
          document.documentElement.dir = LOCALE_META[next].dir;
        }
        if (shouldSyncBackend) {
          void syncLocaleToWorkspaceSettings(next);
        }
      } finally {
        setIsSwitching(false);
      }
    },
    [locale],
  );

  // Sync <html lang/dir> and reconcile explicit cookie/localStorage or authenticated workspace pref on mount
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = LOCALE_META[locale].dir;
  }, [locale]);

  useEffect(() => {
    let cancelled = false;
    async function reconcileOnMount() {
      // 1. Explicit cookie always wins
      const cookieLoc = readCookieLocale();
      if (cookieLoc) {
        if (cookieLoc !== initialLocale && !cancelled) {
          await applyLocale(cookieLoc, { syncBackend: false, persistCookie: false });
        }
        return;
      }

      // 2. Saved localStorage preference (non-sensitive UI locale)
      try {
        const saved = normalizeLocale(window.localStorage.getItem("ff_ui_locale"));
        if (saved && saved !== initialLocale && !cancelled) {
          await applyLocale(saved, { syncBackend: false, persistCookie: true });
          return;
        }
      } catch {
        // Ignore
      }

      // 3. Authenticated workspace persisted uiLocale
      if (hasCsrfCookie()) {
        try {
          const res = await fetch("/api/v1/settings", { credentials: "include" });
          if (res.ok) {
            const data = (await res.json()) as { meeting_prefs?: { uiLocale?: string } };
            const wsLocale = normalizeLocale(data.meeting_prefs?.uiLocale);
            if (wsLocale && wsLocale !== initialLocale && !cancelled) {
              await applyLocale(wsLocale, { syncBackend: false, persistCookie: true });
            }
          }
        } catch {
          // Ignore
        }
      }
    }
    void reconcileOnMount();
    return () => {
      cancelled = true;
    };
  }, [initialLocale, applyLocale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      meta: LOCALE_META[locale] ?? LOCALE_META[DEFAULT_LOCALE],
      isSwitching,
      setLocale: (next, options) => applyLocale(next, options),
    }),
    [locale, isSwitching, applyLocale],
  );

  return (
    <LocaleContext.Provider value={value}>
      <NextIntlClientProvider
        locale={locale}
        messages={messages}
        timeZone="UTC"
        onError={(err) => {
          if (process.env.NODE_ENV === "development") {
            console.warn("[i18n]", err.message);
          }
        }}
        getMessageFallback={({ namespace, key }) => (namespace ? `${namespace}.${key}` : key)}
      >
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useAppLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return {
      locale: DEFAULT_LOCALE,
      meta: LOCALE_META[DEFAULT_LOCALE],
      isSwitching: false,
      setLocale: async () => {},
    };
  }
  return ctx;
}
