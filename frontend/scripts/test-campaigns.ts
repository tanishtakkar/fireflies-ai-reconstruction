import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_CAMPAIGNS,
  markCampaignDismissed,
  pruneExpiredDismissals,
  resolveActiveCampaign,
  type AnnouncementCampaign,
} from "../src/lib/campaigns.ts";

const FIXED_WINDOW_CAMPAIGN: AnnouncementCampaign = {
  id: "launch-2026",
  name: "Product Launch",
  enabled: true,
  priority: 80,
  startsAt: "2026-05-01T00:00:00+05:30",
  endsAt: "2026-05-10T00:00:00+05:30",
  timezone: "Asia/Kolkata",
  title: "May Product Launch",
  message: "New transcript search improvements are live.",
  ctaLabel: "Explore",
  ctaUrl: "/dashboard",
  theme: "neutral",
};

const FALLBACK_ONLY: AnnouncementCampaign = {
  id: "general-fallback",
  name: "General Fallback",
  enabled: true,
  priority: 10,
  timezone: "Asia/Kolkata",
  title: "General Workspace Update",
  message: "Always available fallback.",
  ctaLabel: "Explore",
  ctaUrl: "/plan",
  theme: "neutral",
};

test("1. Before campaign start falls back to general announcement", () => {
  const before = new Date("2026-04-30T23:59:59+05:30");
  const res = resolveActiveCampaign({
    campaigns: [FIXED_WINDOW_CAMPAIGN, FALLBACK_ONLY],
    now: before,
  });
  assert.equal(res?.campaign.id, "general-fallback");
});

test("2. Exactly at campaign start activates campaign (inclusive start)", () => {
  const exactStart = new Date("2026-05-01T00:00:00+05:30");
  const res = resolveActiveCampaign({
    campaigns: [FIXED_WINDOW_CAMPAIGN, FALLBACK_ONLY],
    now: exactStart,
  });
  assert.equal(res?.campaign.id, "launch-2026");
});

test("3. During campaign window returns active campaign", () => {
  const during = new Date("2026-05-05T14:30:00+05:30");
  const res = resolveActiveCampaign({
    campaigns: [FIXED_WINDOW_CAMPAIGN, FALLBACK_ONLY],
    now: during,
  });
  assert.equal(res?.campaign.id, "launch-2026");
});

test("4. Exactly at campaign end transitions cleanly to next eligible campaign", () => {
  const exactEnd = new Date("2026-05-10T00:00:00+05:30");
  const res = resolveActiveCampaign({
    campaigns: [FIXED_WINDOW_CAMPAIGN, FALLBACK_ONLY],
    now: exactEnd,
  });
  assert.equal(res?.campaign.id, "general-fallback");
});

test("5. After campaign end never shows expired campaign", () => {
  const after = new Date("2026-05-11T12:00:00+05:30");
  const res = resolveActiveCampaign({
    campaigns: [FIXED_WINDOW_CAMPAIGN],
    now: after,
  });
  assert.equal(res, null);
});

test("6 & 7. Multiple overlapping campaigns resolve by highest priority", () => {
  const low: AnnouncementCampaign = { ...FIXED_WINDOW_CAMPAIGN, id: "low-p", priority: 50 };
  const high: AnnouncementCampaign = { ...FIXED_WINDOW_CAMPAIGN, id: "high-p", priority: 95 };
  const mid: AnnouncementCampaign = { ...FIXED_WINDOW_CAMPAIGN, id: "mid-p", priority: 75 };
  const res = resolveActiveCampaign({
    campaigns: [low, high, mid],
    now: new Date("2026-05-04T10:00:00+05:30"),
  });
  assert.equal(res?.campaign.id, "high-p");
});

test("8. Year rollover (Dec 27 -> Jan 7) works continuously across Dec 31 and Jan 1", () => {
  const dec31 = new Date("2026-12-31T23:55:00+05:30");
  const jan1 = new Date("2027-01-01T00:05:00+05:30");
  const jan8 = new Date("2027-01-08T00:00:00+05:30");

  const r1 = resolveActiveCampaign({ campaigns: DEFAULT_CAMPAIGNS, now: dec31 });
  const r2 = resolveActiveCampaign({ campaigns: DEFAULT_CAMPAIGNS, now: jan1 });
  const r3 = resolveActiveCampaign({ campaigns: DEFAULT_CAMPAIGNS, now: jan8 });

  assert.equal(r1?.campaign.id, "new-year");
  assert.equal(r1?.instanceId, "new-year-2026-2027");
  assert.equal(r2?.campaign.id, "new-year");
  assert.equal(r2?.instanceId, "new-year-2026-2027");
  assert.equal(r3?.campaign.id, "general-workspace-default");
});

test("9. Leap year Feb 29 window activates on 2028-02-29", () => {
  const leapCampaign: AnnouncementCampaign = {
    id: "leap-day",
    name: "Leap Day Release",
    enabled: true,
    priority: 100,
    annualWindow: { startMonth: 2, startDay: 28, endMonth: 2, endDay: 29 },
    timezone: "Asia/Kolkata",
    title: "Leap Day Workspace Note",
    message: "February 29 feature update.",
    ctaLabel: "View",
    ctaUrl: "/dashboard",
    theme: "neutral",
  };
  const leapDay = new Date("2028-02-29T15:00:00+05:30");
  const res = resolveActiveCampaign({ campaigns: [leapCampaign], now: leapDay });
  assert.equal(res?.campaign.id, "leap-day");
  assert.equal(res?.instanceId, "leap-day-2028");
});

test("10. Different timezones & DST transitions (Asia/Kolkata vs America/New_York)", () => {
  // 2026-12-26 20:00 UTC is already Dec 27 01:30 in Asia/Kolkata (New Year starts!),
  // while still Dec 26 15:00 in America/New_York (still Christmas!).
  const instant = new Date("2026-12-26T20:00:00Z");

  const inKolkata = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS,
    now: instant,
    timezoneOverride: "Asia/Kolkata",
  });
  const inNewYork = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS,
    now: instant,
    timezoneOverride: "America/New_York",
  });

  assert.equal(inKolkata?.campaign.id, "new-year");
  assert.equal(inNewYork?.campaign.id, "christmas");

  // DST spring-forward check in America/New_York (2026-03-08 clocks spring forward 2:00 -> 3:00 EDT)
  const dstCampaign: AnnouncementCampaign = {
    id: "dst-test",
    name: "DST Test",
    enabled: true,
    priority: 90,
    startsAt: "2026-03-08T04:00:00",
    endsAt: "2026-03-09T00:00:00",
    timezone: "America/New_York",
    title: "DST Window",
    message: "Evaluated in EDT (-04:00).",
    ctaLabel: "Open",
    ctaUrl: "/dashboard",
    theme: "spring",
  };
  // 04:00 EDT is 08:00 UTC
  assert.equal(
    resolveActiveCampaign({ campaigns: [dstCampaign], now: new Date("2026-03-08T07:59:59Z") }),
    null,
  );
  assert.equal(
    resolveActiveCampaign({ campaigns: [dstCampaign], now: new Date("2026-03-08T08:00:00Z") })?.campaign.id,
    "dst-test",
  );
});

test("11 & 12. Dismissed campaign stays hidden, but next campaign still displays", () => {
  const christmasTime = new Date("2026-12-20T12:00:00+05:30");
  const activeChristmas = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS,
    now: christmasTime,
  });
  assert.equal(activeChristmas?.campaign.id, "christmas");
  assert.ok(activeChristmas);

  // Dismiss Christmas 2026
  const dismissals = markCampaignDismissed(activeChristmas, {}, christmasTime);

  // During Christmas, Christmas is hidden (falls back to general default if not dismissed)
  const afterDismiss = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS,
    now: new Date("2026-12-22T12:00:00+05:30"),
    dismissals,
  });
  assert.notEqual(afterDismiss?.campaign.id, "christmas");
  assert.equal(afterDismiss?.campaign.id, "general-workspace-default");

  // Once New Year starts, New Year appears automatically even though Christmas was dismissed!
  const newYearTime = new Date("2026-12-28T10:00:00+05:30");
  const activeNewYear = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS,
    now: newYearTime,
    dismissals,
  });
  assert.equal(activeNewYear?.campaign.id, "new-year");

  // Expired dismissal is automatically pruned
  const pruned = pruneExpiredDismissals(dismissals, newYearTime);
  assert.equal(pruned[activeChristmas.instanceId], undefined);
});

test("13. No active campaign fallback (returns default or null when disabled)", () => {
  const quietDate = new Date("2026-08-15T12:00:00+05:30");
  const withDefault = resolveActiveCampaign({ campaigns: DEFAULT_CAMPAIGNS, now: quietDate });
  assert.equal(withDefault?.campaign.id, "general-workspace-default");

  const withoutDefault = resolveActiveCampaign({
    campaigns: DEFAULT_CAMPAIGNS.filter((c) => c.id !== "general-workspace-default"),
    now: quietDate,
  });
  assert.equal(withoutDefault, null);
});

test("14. Disabled campaign is never shown even when inside its date window", () => {
  const disabled: AnnouncementCampaign = { ...FIXED_WINDOW_CAMPAIGN, enabled: false };
  const res = resolveActiveCampaign({
    campaigns: [disabled, FALLBACK_ONLY],
    now: new Date("2026-05-05T12:00:00+05:30"),
  });
  assert.equal(res?.campaign.id, "general-fallback");
});
