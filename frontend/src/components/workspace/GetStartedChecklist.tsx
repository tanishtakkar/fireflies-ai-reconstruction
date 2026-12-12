"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  HelpCircle,
  Info,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import {
  ONBOARDING_REWARD_TASKS,
  calculateOnboardingProgress,
  type OnboardingRewardId,
  type OnboardingRewardTaskDef,
} from "@/lib/onboarding-rewards";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Floating bottom-right "Get started · X/7" pill and expandable onboarding reward panel
 * matching the supplied Fireflies reward panel reference.
 *
 * Rules:
 * - Clicking an activity row expands its details & CTA; it NEVER awards points on click.
 * - Points (+10 each, max 70) are awarded idempotently only after completing/exploring the actual action.
 * - Renders as a floating panel on desktop/tablet and a responsive bottom sheet on mobile.
 */
export function GetStartedChecklist() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    hydrated,
    setHelpModalOpen,
    setActiveOnboardingModal,
  } = useWorkspace();

  const [open, setOpen] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<OnboardingRewardId>("view_demo");
  const containerRef = useRef<HTMLDivElement>(null);

  const rewards = hydrated ? state.onboardingRewards : {};
  const progress = calculateOnboardingProgress(rewards);

  // When opening, auto-expand the first incomplete task (if any) for immediate guidance
  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const firstIncomplete = ONBOARDING_REWARD_TASKS.find((t) => !rewards[t.id]);
        if (firstIncomplete) {
          setExpandedTaskId(firstIncomplete.id);
        }
      }
      return next;
    });
  };

  // Close on Escape key or outside click (preserves all progress)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const onMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  // Keep sticky bottom PlaybackBar and docked composers 100% unobstructed
  const hasDockedBottomBar =
    (pathname.startsWith("/meetings/") && pathname !== "/meetings/import") ||
    pathname === "/daily-brief" ||
    pathname === "/meeting-prep";
  if (hasDockedBottomBar) return null;

  const handleTaskAction = (task: OnboardingRewardTaskDef) => {
    setOpen(false);
    if (task.actionType === "modal_tour") {
      setActiveOnboardingModal("tour");
      return;
    }
    if (task.actionType === "modal_desktop") {
      setActiveOnboardingModal("desktop");
      return;
    }
    if (task.actionType === "modal_mobile") {
      setActiveOnboardingModal("mobile");
      return;
    }
    if (task.href) {
      router.push(task.href);
    }
  };

  const panelBody = (
    <div
      role="dialog"
      aria-label="Complete tasks and earn AI credits"
      className="ff-popover-enter flex max-h-[min(78vh,560px)] w-full flex-col overflow-hidden rounded-t-2xl border border-[#222222] bg-[#121212] text-xs shadow-2xl md:w-[356px] md:rounded-[14px]"
    >
      {/* Header + Credits Summary + 7-Segment Progress Bar */}
      <div className="bg-gradient-to-b from-[#19142B] via-[#15121F] to-[#121212] px-4 pb-3.5 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13.5px] font-medium text-[#F2F2F2]">
            Complete tasks and earn AI credits
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close onboarding panel"
            className="rounded-lg p-1 text-[#8E8E98] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Credits Counter */}
        <div className="mt-3 flex items-baseline gap-2.5">
          <span
            data-testid="onboarding-credits-earned"
            className="text-[32px] font-medium leading-none tracking-tight text-white tabular-nums"
          >
            {progress.creditsEarned}
          </span>
          <div className="flex items-center gap-1.5 text-[12.5px] text-[#B8B8C4]">
            <span>AI Credits Earned</span>
            <Sparkles className="h-3.5 w-3.5 text-[#8B62F7]" />
          </div>
        </div>

        {/* 7-Segment Progress Indicator */}
        <div
          className="mt-3.5 flex gap-1.5"
          role="progressbar"
          aria-valuenow={progress.completedCount}
          aria-valuemin={0}
          aria-valuemax={progress.totalCount}
          aria-label={`${progress.completedCount} of ${progress.totalCount} onboarding activities completed`}
        >
          {ONBOARDING_REWARD_TASKS.map((task, idx) => {
            const filled = idx < progress.completedCount;
            return (
              <span
                key={task.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  filled ? "bg-[#7045EA]" : "bg-[#2C2744]"
                }`}
              />
            );
          })}
        </div>

        {/* Honest In-App Points Notice */}
        <div className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-snug text-[#8A8A96]">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-[#7A7A88]" />
          <span>
            In-app demo points only (max {progress.maxCredits}). Not real OpenAI or Groq API credits.
          </span>
        </div>
      </div>

      {/* All-Completed Banner */}
      {progress.allCompleted && (
        <div className="mx-3 mt-2 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11.5px] text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>All 7 onboarding activities completed — 70/70 in-app points earned!</span>
        </div>
      )}

      {/* Scrollable 7-Activity List */}
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {ONBOARDING_REWARD_TASKS.map((task) => {
          const record = rewards[task.id];
          const isDone = Boolean(record);
          const isExpanded = expandedTaskId === task.id;

          if (isExpanded) {
            return (
              <li
                key={task.id}
                data-testid={`onboarding-task-${task.id}`}
                className="rounded-xl border border-[#2C2C35] bg-[#1E1E24] p-3.5 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedTaskId(task.id)}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isDone
                          ? "border-[#7045EA] bg-[#7045EA] text-white"
                          : "border-[#3E3E4A] bg-transparent"
                      }`}
                    >
                      {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-[13px] font-medium ${
                        isDone ? "text-[#9A9AA6] line-through" : "text-[#F2F2F2]"
                      }`}
                    >
                      {task.title}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-[12px] font-medium tabular-nums ${
                      isDone ? "text-emerald-400" : "text-[#D4D4DC]"
                    }`}
                  >
                    {isDone ? (record?.status === "explored" ? "Explored" : "Earned") : `+${task.points}`}
                  </span>
                </button>

                <div className="pl-6.5 mt-1.5">
                  <p className="text-[11.5px] leading-relaxed text-[#9A9AA6]">
                    {task.description}
                  </p>
                  {task.honestNote && (
                    <p className="mt-1 text-[10.5px] text-[#7A7A88]">{task.honestNote}</p>
                  )}

                  <button
                    type="button"
                    data-testid={`onboarding-cta-${task.id}`}
                    onClick={() => handleTaskAction(task)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-2 text-[12px] font-medium text-white shadow-sm transition-colors hover:bg-[#6136DC]"
                  >
                    {task.id === "view_demo" && <Play className="h-3 w-3 fill-current" />}
                    <span>{isDone ? `Review · ${task.ctaLabel}` : task.ctaLabel}</span>
                  </button>
                </div>
              </li>
            );
          }

          return (
            <li key={task.id} data-testid={`onboarding-task-${task.id}`}>
              <button
                type="button"
                onClick={() => setExpandedTaskId(task.id)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-[#1B1B21]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      isDone
                        ? "border-[#7045EA] bg-[#7045EA] text-white"
                        : "border-[#3A3A46] bg-transparent"
                    }`}
                  >
                    {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span
                    className={`truncate text-[13px] ${
                      isDone ? "text-[#80808C] line-through" : "text-[#D4D4DC]"
                    }`}
                  >
                    {task.title}
                  </span>
                </span>
                <span
                  className={`shrink-0 text-[12px] tabular-nums ${
                    isDone ? "font-medium text-emerald-400" : "text-[#9A9AA6]"
                  }`}
                >
                  {isDone ? (record?.status === "explored" ? "Explored" : "Earned") : `+${task.points}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div ref={containerRef} className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5">
      {/* Single responsive panel: floating above pill on desktop/tablet, bottom sheet on mobile */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-xs md:static md:inset-auto md:z-auto md:block md:bg-transparent md:backdrop-blur-none">
          <div className="w-full md:w-auto">{panelBody}</div>
        </div>
      )}

      {/* Floating Bottom-Right Pill + Help Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="get-started-pill"
          onClick={handleToggleOpen}
          aria-expanded={open}
          aria-haspopup="dialog"
          className="ff-interactive inline-flex items-center gap-2 rounded-full border border-[#222222] bg-[#141414] px-3.5 py-2 text-xs font-medium text-[#F2F2F2] shadow-lg hover:border-[#303030] hover:bg-[#191919]"
        >
          <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#4E3C8A]">
            {progress.allCompleted ? (
              <Check className="h-2.5 w-2.5 text-emerald-400 stroke-[3]" />
            ) : progress.completedCount > 0 ? (
              <span className="h-2 w-2 rounded-full bg-[#7045EA]" />
            ) : null}
          </span>
          <span>
            Get started · {progress.completedCount}/{progress.totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setHelpModalOpen(true)}
          aria-label="Workspace help and shortcuts"
          className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#ECEEF5] text-[#101010] shadow-lg transition-transform hover:scale-105 md:flex"
        >
          <HelpCircle className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
        </button>
      </div>
    </div>
  );
}
