import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_ONBOARDING_POINTS,
  ONBOARDING_REWARD_TASKS,
  awardOnboardingReward,
  calculateOnboardingProgress,
  normalizeOnboardingRewards,
  type OnboardingRewardsMap,
} from "../src/lib/onboarding-rewards.ts";

test("exact 7 onboarding activities exist with 10 pts each (max 70)", () => {
  assert.equal(ONBOARDING_REWARD_TASKS.length, 7);
  assert.equal(MAX_ONBOARDING_POINTS, 70);
  for (const task of ONBOARDING_REWARD_TASKS) {
    assert.equal(task.points, 10);
  }
});

test("reward accounting is idempotent and never awards duplicate points", () => {
  let rewards: OnboardingRewardsMap = {};
  rewards = awardOnboardingReward(rewards, "view_demo", { nowIso: "2026-12-12T10:00:00.000Z" });
  const firstCompletedAt = rewards.view_demo?.completedAt;
  assert.equal(calculateOnboardingProgress(rewards).creditsEarned, 10);
  assert.equal(calculateOnboardingProgress(rewards).completedCount, 1);

  // Calling again must NOT duplicate points or overwrite timestamp
  rewards = awardOnboardingReward(rewards, "view_demo", { nowIso: "2026-12-12T11:00:00.000Z" });
  assert.equal(rewards.view_demo?.completedAt, firstCompletedAt);
  assert.equal(calculateOnboardingProgress(rewards).creditsEarned, 10);
  assert.equal(calculateOnboardingProgress(rewards).completedCount, 1);
});

test("completing all 7 activities yields exactly 70 points and allCompleted=true", () => {
  let rewards: OnboardingRewardsMap = {};
  for (const task of ONBOARDING_REWARD_TASKS) {
    const status = task.id === "desktop_app" || task.id === "mobile_app" ? "explored" : "completed";
    rewards = awardOnboardingReward(rewards, task.id, { status });
  }
  const summary = calculateOnboardingProgress(rewards);
  assert.equal(summary.completedCount, 7);
  assert.equal(summary.totalCount, 7);
  assert.equal(summary.creditsEarned, 70);
  assert.equal(summary.allCompleted, true);
  assert.equal(rewards.desktop_app?.status, "explored");
  assert.equal(rewards.mobile_app?.status, "explored");
});

test("normalizeOnboardingRewards drops invalid/unknown IDs and never exceeds 70", () => {
  const normalized = normalizeOnboardingRewards({
    view_demo: { completedAt: "2026-12-12T10:00:00.000Z", status: "completed" },
    bogus_extra_task: { completedAt: "2026-12-12T10:00:00.000Z", status: "completed" },
  });
  assert.equal(Object.keys(normalized).length, 1);
  assert.equal(calculateOnboardingProgress(normalized).creditsEarned, 10);
});
