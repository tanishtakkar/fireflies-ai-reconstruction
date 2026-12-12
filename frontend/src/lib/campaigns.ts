/**
 * Configuration-driven, date-aware announcement campaign registry & resolver.
 *
 * Design principles:
 * - Zero hardcoded date checks inside JSX.
 * - Supports both fixed ISO-8601 windows and recurring annual windows (including year rollover
 *   such as Dec 27 -> Jan 5 and leap years such as Feb 29) evaluated in any IANA timezone
 *   (default: Asia/Kolkata) with native Intl DST handling.
 * - Honest promotional content: optional `offer` metadata is only rendered when explicitly
 *   configured. Built-in defaults use informational product announcements with zero invented discounts.
 * - Per-campaign dismissal persistence keyed by resolved campaign cycle ID so dismissing one
 *   campaign never blocks future campaigns.
 */

export type CampaignTheme =
  | "neutral"
  | "black-friday"
  | "festive"
  | "new-year"
  | "valentine"
  | "spring"
  | "summer"
  | "autumn";

export interface CampaignOffer {
  badgeLabel: string;
  discountPercent?: number;
  code?: string;
}

export interface AnnualWindow {
  /** 1-12 */
  startMonth: number;
  /** 1-31 */
  startDay: number;
  /** 1-12 */
  endMonth: number;
  /** 1-31 */
  endDay: number;
  /** HH:mm:ss in campaign timezone, defaults to 00:00:00 */
  startTime?: string;
  /** HH:mm:ss in campaign timezone, defaults to 23:59:59 */
  endTime?: string;
}

export interface AnnouncementCampaign {
  /** Stable logical campaign ID (e.g. "christmas", "new-year", "q1-launch"). */
  id: string;
  name: string;
  enabled: boolean;
  /** Higher number wins when multiple campaigns overlap. */
  priority: number;
  /** Fixed UTC/offset ISO-8601 start (inclusive). Mutually exclusive with `annualWindow`. */
  startsAt?: string;
  /** Fixed UTC/offset ISO-8601 end (exclusive). Mutually exclusive with `annualWindow`. */
  endsAt?: string;
  /** Recurring annual calendar window evaluated in `timezone`. */
  annualWindow?: AnnualWindow;
  /** IANA timezone identifier (default: "Asia/Kolkata"). */
  timezone: string;
  title: string;
  message: string;
  icon?: string;
  ctaLabel: string;
  ctaUrl: string;
  theme: CampaignTheme;
  /** Optional commercial offer — ONLY displayed when explicitly configured. */
  offer?: CampaignOffer;
}

export interface ResolvedCampaign {
  /** Cycle-scoped ID (e.g. "christmas-2026" or fixed campaign.id) used for dismissal keying. */
  instanceId: string;
  campaign: AnnouncementCampaign;
  /** Exact epoch ms when this active cycle ends (used to prune expired dismissals). */
  cycleEndsAtMs: number;
}

export const DEFAULT_CAMPAIGN_TIMEZONE = "Asia/Kolkata";
export const DISMISSAL_STORAGE_KEY = "fireflies.announcement.dismissals.v1";

/**
 * Default annual campaign schedule.
 * All built-in entries are honest informational workspace announcements (no fabricated discounts).
 */
export const DEFAULT_CAMPAIGNS: AnnouncementCampaign[] = [
  {
    id: "new-year",
    name: "New Year Productivity Launch",
    enabled: true,
    priority: 90,
    annualWindow: { startMonth: 12, startDay: 27, endMonth: 1, endDay: 7 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "New Year Workspace Launch",
    message: "Kick off the year with Daily Briefs, Meeting Prep, and SQLite FTS5 search.",
    icon: "✦",
    ctaLabel: "Open Daily Brief",
    ctaUrl: "/daily-brief",
    theme: "new-year",
  },
  {
    id: "valentine",
    name: "February Collaboration Update",
    enabled: true,
    priority: 70,
    annualWindow: { startMonth: 2, startDay: 10, endMonth: 2, endDay: 16 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "Team Collaboration Update",
    message: "Share meeting recaps, action items, and AI Skills across your workspace.",
    icon: "◆",
    ctaLabel: "Explore AI Skills",
    ctaUrl: "/ai-skills",
    theme: "valentine",
  },
  {
    id: "spring",
    name: "Spring Workflow Refresh",
    enabled: true,
    priority: 65,
    annualWindow: { startMonth: 3, startDay: 15, endMonth: 3, endDay: 31 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "Spring Workflow Refresh",
    message: "Organize transcripts with topic channels, Scheduler links, and Voice Agents.",
    icon: "✿",
    ctaLabel: "Open Scheduler",
    ctaUrl: "/scheduler",
    theme: "spring",
  },
  {
    id: "summer",
    name: "Summer Productivity Release",
    enabled: true,
    priority: 65,
    annualWindow: { startMonth: 6, startDay: 1, endMonth: 6, endDay: 21 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "Summer Productivity Release",
    message: "Analyze speaker talk-time, track action items, and export transcripts in 4 formats.",
    icon: "☀",
    ctaLabel: "View Analytics",
    ctaUrl: "/analytics",
    theme: "summer",
  },
  {
    id: "halloween",
    name: "October Release Spotlight",
    enabled: true,
    priority: 70,
    annualWindow: { startMonth: 10, startDay: 24, endMonth: 11, endDay: 1 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "October Workspace Spotlight",
    message: "Catch every decision and blocker automatically with AI Skills and AskFred.",
    icon: "◈",
    ctaLabel: "Explore AI Skills",
    ctaUrl: "/ai-skills",
    theme: "autumn",
  },
  {
    id: "black-friday",
    name: "November Seasonal Spotlight",
    enabled: true,
    priority: 85,
    annualWindow: { startMonth: 11, startDay: 20, endMonth: 12, endDay: 2 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "November Workspace Showcase",
    message: "All core meeting intelligence, FTS5 search, and exports remain Free Forever.",
    icon: "✦",
    ctaLabel: "Compare Plans",
    ctaUrl: "/plan",
    theme: "black-friday",
  },
  {
    id: "christmas",
    name: "Christmas Workspace Update",
    enabled: true,
    priority: 95,
    annualWindow: { startMonth: 12, startDay: 10, endMonth: 12, endDay: 26 },
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "Christmas Workspace Update",
    message: "Wrap up Q4 with automated Daily Briefs, Meeting Prep, and full transcript exports.",
    icon: "❄",
    ctaLabel: "Explore Updates",
    ctaUrl: "/daily-brief",
    theme: "festive",
  },
  {
    id: "general-workspace-default",
    name: "General Workspace Announcement",
    enabled: true,
    priority: 10,
    timezone: DEFAULT_CAMPAIGN_TIMEZONE,
    title: "Free Forever Workspace",
    message: "Full transcripts, SQLite FTS5 search, and AI Skills unlocked locally.",
    icon: "✦",
    ctaLabel: "View Plans",
    ctaUrl: "/plan",
    theme: "neutral",
  },
];

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/**
 * Extracts wall-clock date/time components for `date` in an IANA timezone (DST-aware).
 */
export function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const map: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour === "24" ? "0" : map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

/**
 * Converts a wall-clock date/time in an IANA timezone to exact UTC epoch milliseconds,
 * accurately handling DST spring-forward and fall-back transitions via 2-step convergence.
 */
export function zonedWallTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string,
): number {
  const desiredUtcWall = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = desiredUtcWall;
  for (let i = 0; i < 3; i += 1) {
    const actual = getZonedParts(new Date(guess), timeZone);
    const actualUtcWall = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
    );
    const diff = desiredUtcWall - actualUtcWall;
    if (diff === 0) break;
    guess += diff;
  }
  return guess;
}

function parseHms(timeStr: string | undefined, fallback: [number, number, number]): [number, number, number] {
  if (!timeStr) return fallback;
  const parts = timeStr.split(":").map((v) => Number(v));
  return [parts[0] ?? fallback[0], parts[1] ?? fallback[1], parts[2] ?? fallback[2]];
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function clampDay(year: number, month: number, day: number): number {
  return Math.min(day, daysInMonth(year, month));
}

function parseCampaignInstant(value: string, timeZone: string): number {
  // If string includes explicit offset or trailing Z, Date.parse is authoritative.
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)) {
    return Date.parse(value);
  }
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!match) return Date.parse(value);
  return zonedWallTimeToUtcMs(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4] ?? 0),
    Number(match[5] ?? 0),
    Number(match[6] ?? 0),
    timeZone,
  );
}

/**
 * Evaluates whether a single campaign is active at `now` and returns its cycle metadata.
 * Boundary rule: half-open `[startMs, endMs)` — inclusive at exact start, ends cleanly at exact end.
 */
export function evaluateCampaignWindow(
  campaign: AnnouncementCampaign,
  now: Date,
  timezoneOverride?: string,
): ResolvedCampaign | null {
  if (!campaign.enabled) return null;

  const tz = timezoneOverride || campaign.timezone || DEFAULT_CAMPAIGN_TIMEZONE;
  const nowMs = now.getTime();

  // Case 1: Fixed start/end window
  if (campaign.startsAt && campaign.endsAt) {
    const startMs = parseCampaignInstant(campaign.startsAt, tz);
    const endMs = parseCampaignInstant(campaign.endsAt, tz);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) return null;
    if (nowMs >= startMs && nowMs < endMs) {
      return {
        instanceId: campaign.id,
        campaign,
        cycleEndsAtMs: endMs,
      };
    }
    return null;
  }

  // Case 2: Recurring annual window (supports cross-year rollover & leap years)
  if (campaign.annualWindow) {
    const w = campaign.annualWindow;
    const zonedNow = getZonedParts(now, tz);
    const crossesYear =
      w.endMonth < w.startMonth || (w.endMonth === w.startMonth && w.endDay < w.startDay);
    const [sh, sm, ss] = parseHms(w.startTime, [0, 0, 0]);
    const [eh, em, es] = parseHms(w.endTime, [23, 59, 59]);

    const candidateStartYears = crossesYear
      ? [zonedNow.year - 1, zonedNow.year]
      : [zonedNow.year];

    for (const startYear of candidateStartYears) {
      const endYear = crossesYear ? startYear + 1 : startYear;
      const startMs = zonedWallTimeToUtcMs(
        startYear,
        w.startMonth,
        clampDay(startYear, w.startMonth, w.startDay),
        sh,
        sm,
        ss,
        tz,
      );
      // Inclusive of the configured endTime second by adding +1000ms for half-open [start, end)
      const endMs =
        zonedWallTimeToUtcMs(
          endYear,
          w.endMonth,
          clampDay(endYear, w.endMonth, w.endDay),
          eh,
          em,
          es,
          tz,
        ) + 1000;

      if (nowMs >= startMs && nowMs < endMs) {
        const suffix = crossesYear ? `${startYear}-${endYear}` : `${startYear}`;
        return {
          instanceId: `${campaign.id}-${suffix}`,
          campaign,
          cycleEndsAtMs: endMs,
        };
      }
    }
    return null;
  }

  // Case 3: Always-eligible fallback campaign (no start/end window)
  const fallbackEnd = nowMs + 365 * 24 * 60 * 60 * 1000;
  return {
    instanceId: campaign.id,
    campaign,
    cycleEndsAtMs: fallbackEnd,
  };
}

export type DismissalMap = Record<string, number>;

export function pruneExpiredDismissals(dismissals: DismissalMap, now: Date): DismissalMap {
  const nowMs = now.getTime();
  const next: DismissalMap = {};
  for (const [id, expiresAtMs] of Object.entries(dismissals)) {
    if (typeof expiresAtMs === "number" && expiresAtMs > nowMs) {
      next[id] = expiresAtMs;
    }
  }
  return next;
}

export function isCampaignDismissed(
  instanceId: string,
  dismissals: DismissalMap,
  now: Date,
): boolean {
  const expiresAtMs = dismissals[instanceId];
  return typeof expiresAtMs === "number" && expiresAtMs > now.getTime();
}

export function markCampaignDismissed(
  resolved: ResolvedCampaign,
  dismissals: DismissalMap,
  now: Date,
): DismissalMap {
  const pruned = pruneExpiredDismissals(dismissals, now);
  return {
    ...pruned,
    [resolved.instanceId]: resolved.cycleEndsAtMs,
  };
}

/**
 * Selects the highest-priority active, non-dismissed campaign at `now`.
 * Returns `null` if no eligible campaign exists (or all eligible campaigns are dismissed).
 */
export function resolveActiveCampaign(options: {
  campaigns?: AnnouncementCampaign[];
  now?: Date;
  dismissals?: DismissalMap;
  timezoneOverride?: string;
}): ResolvedCampaign | null {
  const campaigns = options.campaigns ?? DEFAULT_CAMPAIGNS;
  const now = options.now ?? new Date();
  const dismissals = options.dismissals ?? {};

  const active: ResolvedCampaign[] = [];
  for (const c of campaigns) {
    const resolved = evaluateCampaignWindow(c, now, options.timezoneOverride);
    if (!resolved) continue;
    if (isCampaignDismissed(resolved.instanceId, dismissals, now)) continue;
    active.push(resolved);
  }

  if (active.length === 0) return null;

  active.sort((a, b) => {
    if (b.campaign.priority !== a.campaign.priority) {
      return b.campaign.priority - a.campaign.priority;
    }
    // Tie-break: bounded seasonal campaign beats unbounded fallback
    const aBounded = Boolean(a.campaign.startsAt || a.campaign.annualWindow) ? 1 : 0;
    const bBounded = Boolean(b.campaign.startsAt || b.campaign.annualWindow) ? 1 : 0;
    if (bBounded !== aBounded) return bBounded - aBounded;
    return a.campaign.id.localeCompare(b.campaign.id);
  });

  return active[0] ?? null;
}

/**
 * Reads persisted per-campaign dismissals from localStorage safely.
 */
export function readStoredDismissals(now: Date = new Date()): DismissalMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DISMISSAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as DismissalMap;
    if (!parsed || typeof parsed !== "object") return {};
    return pruneExpiredDismissals(parsed, now);
  } catch {
    return {};
  }
}

export function writeStoredDismissals(dismissals: DismissalMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISSAL_STORAGE_KEY, JSON.stringify(dismissals));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

/**
 * Parses an optional preview date override (`?bannerDate=2026-12-20T12:00:00` or ISO string)
 * so developers/QA can simulate any campaign date without changing the OS system clock.
 */
export function parsePreviewDateParam(value: string | null | undefined): Date | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return new Date(ms);
}
