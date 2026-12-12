/**
 * Deterministic, idempotent in-app onboarding reward engine (7 activities x 10 pts = max 70 pts).
 *
 * IMPORTANT: These are internal demonstration onboarding points persisted per-browser
 * (to avoid leaking one visitor's progress to another in the shared demo workspace).
 * They are NOT real OpenAI or Groq API credits and do not increase provider API quota.
 */

export type OnboardingRewardId =
  | "view_demo"
  | "set_language"
  | "first_meeting"
  | "desktop_app"
  | "mobile_app"
  | "connect_slack_email"
  | "invite_teammate";

export type OnboardingRewardStatus = "completed" | "explored";

export interface OnboardingRewardRecord {
  completedAt: string;
  status: OnboardingRewardStatus;
  detail?: string;
}

export type OnboardingRewardsMap = Partial<Record<OnboardingRewardId, OnboardingRewardRecord>>;

export interface OnboardingRewardTaskDef {
  id: OnboardingRewardId;
  title: string;
  description: string;
  ctaLabel: string;
  points: 10;
  actionType: "modal_tour" | "modal_desktop" | "modal_mobile" | "route";
  href?: string;
  honestNote?: string;
}

export const POINTS_PER_ACTIVITY = 10;
export const MAX_ONBOARDING_POINTS = 70;

export const ONBOARDING_REWARD_TASKS: readonly OnboardingRewardTaskDef[] = [
  {
    id: "view_demo",
    title: "View Fireflies demo",
    description: "Explore the potential of fireflies",
    ctaLabel: "View Now (5 min)",
    points: 10,
    actionType: "modal_tour",
  },
  {
    id: "set_language",
    title: "Set your language",
    description: "Save your preferred meeting transcription language in Settings",
    ctaLabel: "Open Language Settings",
    points: 10,
    actionType: "route",
    href: "/settings?highlight=language",
  },
  {
    id: "first_meeting",
    title: "Have your first meeting",
    description: "Create a new meeting or import a transcript to persist it in SQLite",
    ctaLabel: "Import or Create Meeting",
    points: 10,
    actionType: "route",
    href: "/meetings/import",
  },
  {
    id: "desktop_app",
    title: "Install desktop app",
    description: "Preview desktop capture workflows (no native executable installed)",
    ctaLabel: "Preview Desktop Experience",
    points: 10,
    actionType: "modal_desktop",
    honestNote: "Web demo preview only — no native desktop installer.",
  },
  {
    id: "mobile_app",
    title: "Install mobile app",
    description: "Preview the responsive mobile companion layout (web demo)",
    ctaLabel: "Preview Mobile Experience",
    points: 10,
    actionType: "modal_mobile",
    honestNote: "Responsive web preview only — no native mobile app.",
  },
  {
    id: "connect_slack_email",
    title: "Connect to Slack & Email",
    description: "Configure local demo Slack or Gmail states in Integrations",
    ctaLabel: "Configure Integrations",
    points: 10,
    actionType: "route",
    href: "/integrations",
    honestNote: "Local demo connection state (not live OAuth).",
  },
  {
    id: "invite_teammate",
    title: "Invite teammate to join",
    description: "Record a demo teammate invitation in Team Settings",
    ctaLabel: "Open Team Settings",
    points: 10,
    actionType: "route",
    href: "/settings?scope=team&section=teammates",
    honestNote: "Persists local demo teammate — no external email sent.",
  },
] as const;

const VALID_IDS = new Set<string>(ONBOARDING_REWARD_TASKS.map((t) => t.id));

export function normalizeOnboardingRewards(raw: unknown): OnboardingRewardsMap {
  if (!raw || typeof raw !== "object") return {};
  const result: OnboardingRewardsMap = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_IDS.has(key) || !value || typeof value !== "object") continue;
    const rec = value as Partial<OnboardingRewardRecord>;
    const status: OnboardingRewardStatus = rec.status === "explored" ? "explored" : "completed";
    result[key as OnboardingRewardId] = {
      completedAt: typeof rec.completedAt === "string" ? rec.completedAt : new Date(0).toISOString(),
      status,
      detail: typeof rec.detail === "string" ? rec.detail : undefined,
    };
  }
  return result;
}

/**
 * Idempotently marks an onboarding activity complete/explored.
 * Never awards duplicate rewards and never overwrites an existing completion record.
 */
export function awardOnboardingReward(
  current: OnboardingRewardsMap,
  id: OnboardingRewardId,
  options?: { status?: OnboardingRewardStatus; detail?: string; nowIso?: string },
): OnboardingRewardsMap {
  if (!VALID_IDS.has(id)) return current;
  if (current[id]) return current;
  return {
    ...current,
    [id]: {
      completedAt: options?.nowIso ?? new Date().toISOString(),
      status: options?.status ?? "completed",
      detail: options?.detail,
    },
  };
}

export interface OnboardingProgressSummary {
  completedCount: number;
  totalCount: number;
  creditsEarned: number;
  maxCredits: number;
  allCompleted: boolean;
}

export function calculateOnboardingProgress(
  rewards: OnboardingRewardsMap,
): OnboardingProgressSummary {
  const validCompleted = ONBOARDING_REWARD_TASKS.filter((task) => Boolean(rewards[task.id])).length;
  const totalCount = ONBOARDING_REWARD_TASKS.length;
  const creditsEarned = Math.min(MAX_ONBOARDING_POINTS, validCompleted * POINTS_PER_ACTIVITY);
  return {
    completedCount: validCompleted,
    totalCount,
    creditsEarned,
    maxCredits: MAX_ONBOARDING_POINTS,
    allCompleted: validCompleted >= totalCount,
  };
}
