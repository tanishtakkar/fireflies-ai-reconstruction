import { DEFAULT_LOCALE, LOCALE_META, normalizeLocale, type AppLocale } from "@/i18n/config";

function resolveIntlLocale(locale?: string): string {
  const active =
    normalizeLocale(locale) ??
    (typeof document !== "undefined" ? normalizeLocale(document.documentElement.lang) : null) ??
    DEFAULT_LOCALE;
  return LOCALE_META[active as AppLocale].intlLocale;
}

export function formatMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSec = Math.floor(safe / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatDurationBadge(durationMs: number, locale?: string): string {
  if (durationMs <= 0) return "—";
  const mins = Math.max(1, Math.round(durationMs / 60_000));
  const intlLocale = resolveIntlLocale(locale);
  const formatted = new Intl.NumberFormat(intlLocale).format(mins);
  return `${formatted} min`;
}

export function formatMeetingDate(iso: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(resolveIntlLocale(locale), {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatMeetingTime(iso: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(resolveIntlLocale(locale), {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatNumber(value: number, locale?: string): string {
  return new Intl.NumberFormat(resolveIntlLocale(locale)).format(value);
}

export function formatCurrency(amount: number, currency = "USD", locale?: string): string {
  return new Intl.NumberFormat(resolveIntlLocale(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRelativeDate(iso: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffSec = Math.round((d.getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(resolveIntlLocale(locale), { numeric: "auto" });
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(diffSec, "second");
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  return rtf.format(Math.round(diffSec / 86400), "day");
}

export function speakerInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

const SPEAKER_BADGE_COLORS = [
  "bg-violet-500/25 text-violet-200 border-violet-500/40",
  "bg-pink-500/25 text-pink-200 border-pink-500/40",
  "bg-emerald-500/25 text-emerald-200 border-emerald-500/40",
  "bg-sky-500/25 text-sky-200 border-sky-500/40",
  "bg-amber-500/25 text-amber-200 border-amber-500/40",
  "bg-indigo-500/25 text-indigo-200 border-indigo-500/40",
];

export function speakerBadgeClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % SPEAKER_BADGE_COLORS.length;
  }
  return SPEAKER_BADGE_COLORS[hash] ?? SPEAKER_BADGE_COLORS[0]!;
}

/**
 * Safely splits text around case-insensitive search matches without dangerouslySetInnerHTML.
 */
export function splitHighlightTokens(text: string, query: string): { text: string; match: boolean }[] {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === q.toLowerCase(),
    }));
}
