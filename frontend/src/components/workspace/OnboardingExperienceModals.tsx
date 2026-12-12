"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  FileText,
  Home,
  Info,
  ListTodo,
  Monitor,
  Rss,
  Settings,
  Smartphone,
  Sparkles,
  Video,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "./WorkspaceProvider";

interface TourStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  route: string;
  icon: typeof Home;
}

const PRODUCT_TOUR_STEPS: TourStep[] = [
  {
    id: "dashboard",
    title: "1. Workspace Dashboard",
    subtitle: "Your central command center",
    description:
      "Navigate every workflow from the compact 48px icon rail and 228px sidebar. Launch AskFred, jump to quick actions, or track your onboarding progress without leaving your workspace.",
    highlights: [
      "Unified dark-charcoal workspace across all routes",
      "Dynamic seasonal announcements and quick actions",
      "Keyboard shortcut Cmd/Ctrl+K for instant FTS5 search",
    ],
    route: "/dashboard",
    icon: Home,
  },
  {
    id: "askfred",
    title: "2. AskFred Conversational AI",
    subtitle: "Natural conversation + real workspace tools",
    description:
      "AskFred streams conversational responses, runs controlled tools against your persisted meetings and tasks, and requires explicit confirmation before creating or modifying records.",
    highlights: [
      "Persistent SQLite conversation threads in the sidebar",
      "Token-by-token SSE streaming with cancellation support",
      "Explicit confirmation cards for write actions",
    ],
    route: "/dashboard",
    icon: Bot,
  },
  {
    id: "meetings",
    title: "3. Meetings Library",
    subtitle: "Search, filter, create, and import transcripts",
    description:
      "Browse all persisted meetings in a dense Fireflies-style table. Filter by topic, participant, or status, create new meetings, or import VTT, TXT, and JSON transcripts.",
    highlights: [
      "Idempotent transcript import with format detection",
      "Full CRUD backed by FastAPI + SQLite",
      "Honest handling of plain-text transcripts without fabricated timestamps",
    ],
    route: "/meetings",
    icon: Video,
  },
  {
    id: "meeting-detail",
    title: "4. Three-Column Meeting Detail",
    subtitle: "Summary, interactive transcript & synced playback",
    description:
      "Inspect AI-generated summaries, timestamped chapters, speaker analytics, and editable transcripts side by side with a synchronized playback scrubber and multi-format export.",
    highlights: [
      "Inline transcript & summary editing with 409 conflict protection",
      "Find-in-transcript search with previous/next navigation",
      "Export to Markdown, TXT, JSON, or VTT",
    ],
    route: "/meetings",
    icon: FileText,
  },
  {
    id: "tasks",
    title: "5. Task Manager",
    subtitle: "Action items linked to source timestamps",
    description:
      "Track every follow-up across your meetings. Filter by status or priority, mark items complete, or jump straight back to the exact transcript timestamp where a task originated.",
    highlights: [
      "Cross-meeting action item tracking in SQLite",
      "Instant completion toggling and priority filtering",
      "Direct deep-links into source meeting moments",
    ],
    route: "/tasks",
    icon: ListTodo,
  },
  {
    id: "daily-brief",
    title: "6. Daily Brief",
    subtitle: "Grounded digest of recent workspace activity",
    description:
      "Review a structured daily summary built directly from your persisted meetings, key decisions, and open tasks—without fabricated inbox or calendar data.",
    highlights: [
      "Synthesizes real persisted meetings and tasks",
      "Grounded Q&A over recent workspace records",
      "Pairs with Meeting Prep for upcoming discussions",
    ],
    route: "/daily-brief",
    icon: Rss,
  },
  {
    id: "settings",
    title: "7. Settings & Team Workspace",
    subtitle: "Language preferences, capture rules & teammates",
    description:
      "Configure your default transcription language, meeting auto-join rules, and demo teammate directory. Changes persist cleanly in the FastAPI SQLite backend.",
    highlights: [
      "Persistent language and auto-join preferences",
      "Team member directory with local demo invites",
      "Always-accessible Free workspace with zero payment gates",
    ],
    route: "/settings",
    icon: Settings,
  },
];

export function OnboardingExperienceModals() {
  const router = useRouter();
  const {
    state,
    activeOnboardingModal,
    setActiveOnboardingModal,
    completeOnboardingReward,
  } = useWorkspace();

  const [tourIndex, setTourIndex] = useState(0);

  const closeModal = () => {
    setActiveOnboardingModal(null);
    setTourIndex(0);
  };

  const currentStep = PRODUCT_TOUR_STEPS[tourIndex] ?? PRODUCT_TOUR_STEPS[0]!;
  const StepIcon = currentStep.icon;
  const isFirst = tourIndex === 0;
  const isLast = tourIndex === PRODUCT_TOUR_STEPS.length - 1;

  const desktopExplored = Boolean(state.onboardingRewards.desktop_app);
  const mobileExplored = Boolean(state.onboardingRewards.mobile_app);

  return (
    <>
      {/* 1. Interactive Guided Product Tour Modal (Activity 1: View Fireflies demo) */}
      <Modal
        open={activeOnboardingModal === "tour"}
        onClose={closeModal}
        title="Fireflies Guided Product Tour"
        description={`Step ${tourIndex + 1} of ${PRODUCT_TOUR_STEPS.length} — Complete all 7 steps to earn +10 in-app onboarding points.`}
        className="max-w-xl"
      >
        <div className="space-y-4">
          {/* 7-step progress segments */}
          <div className="flex gap-1.5" aria-label={`Tour progress: step ${tourIndex + 1} of ${PRODUCT_TOUR_STEPS.length}`}>
            {PRODUCT_TOUR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setTourIndex(idx)}
                aria-label={`Go to step ${idx + 1}: ${s.title}`}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx <= tourIndex ? "bg-[#7045EA]" : "bg-[#26262E]"
                }`}
              />
            ))}
          </div>

          {/* Step Card */}
          <div className="rounded-xl border border-[#26262E] bg-[#16161B] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-[#1D1734] text-violet-300">
                <StepIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-medium text-[#F2F2F2]">{currentStep.title}</h3>
                <p className="mt-0.5 text-xs text-violet-300">{currentStep.subtitle}</p>
              </div>
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-[#B8B8C2]">
              {currentStep.description}
            </p>

            <ul className="mt-3.5 space-y-1.5">
              {currentStep.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-[#D4D4DC]">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#8E8E98] transition-colors hover:bg-white/5 hover:text-[#F2F2F2]"
            >
              Skip Tour
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2A34] bg-[#18181E] px-3 py-1.5 text-xs font-medium text-[#D4D4DC] transition-colors hover:bg-[#22222A] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setTourIndex((i) => Math.min(PRODUCT_TOUR_STEPS.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#6136DC]"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    completeOnboardingReward("view_demo", {
                      status: "completed",
                      detail: "Completed 7-step interactive product tour",
                    });
                    closeModal();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#6136DC]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Finish Tour (+10)
                </button>
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* 2. Desktop Experience Preview Modal (Activity 4: Install desktop app) */}
      <Modal
        open={activeOnboardingModal === "desktop"}
        onClose={closeModal}
        title="Desktop App Experience Preview"
        description="Honest preview of desktop capture capabilities within this web reconstruction."
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <span className="font-medium text-amber-100">Web Demo Disclosure:</span> This
              application is a web workspace and does not ship or install a native macOS or Windows
              desktop executable. Completing this step marks the desktop experience as{" "}
              <span className="font-medium text-white">Explored</span>, not installed.
            </div>
          </div>

          <div className="rounded-xl border border-[#26262E] bg-[#16161B] p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-300">
                <Monitor className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[13.5px] font-medium text-[#F2F2F2]">
                  Fireflies Desktop Companion (Preview)
                </div>
                <div className="text-[11.5px] text-[#9A9AA4]">
                  Botless system-audio capture &amp; quick dictation concept
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-[#25252D] bg-[#111116] p-2.5 text-xs">
                <div className="font-medium text-[#E5E5EC]">Web Alternative Active</div>
                <p className="mt-1 text-[11px] text-[#9A9AA4]">
                  Import VTT, TXT, or JSON transcripts directly in your browser right now.
                </p>
              </div>
              <div className="rounded-lg border border-[#25252D] bg-[#111116] p-2.5 text-xs">
                <div className="font-medium text-[#E5E5EC]">Keyboard-First Workflow</div>
                <p className="mt-1 text-[11px] text-[#9A9AA4]">
                  Use Cmd/Ctrl+K anywhere in the web app for instant transcript search.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                closeModal();
                router.push("/meetings/import");
              }}
              className="rounded-lg border border-[#2A2A34] bg-[#18181E] px-3 py-1.5 text-xs font-medium text-[#D4D4DC] hover:bg-[#22222A]"
            >
              Open Web Import Instead
            </button>

            <button
              type="button"
              onClick={() => {
                completeOnboardingReward("desktop_app", {
                  status: "explored",
                  detail: "Desktop experience preview explored (no native app installed)",
                });
                closeModal();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#6136DC]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {desktopExplored ? "Explored (Close)" : "Mark Desktop Explored (+10)"}
            </button>
          </div>
        </div>
      </Modal>

      {/* 3. Mobile Companion Preview Modal (Activity 5: Install mobile app) */}
      <Modal
        open={activeOnboardingModal === "mobile"}
        onClose={closeModal}
        title="Mobile Companion Experience Preview"
        description="Responsive mobile web workspace preview (390px layout)."
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <span className="font-medium text-amber-100">Web Demo Disclosure:</span> No native
              iOS or Android app store binary is installed. This application delivers a responsive
              mobile web interface; confirming below marks this step as{" "}
              <span className="font-medium text-white">Explored</span>.
            </div>
          </div>

          {/* Miniature responsive mobile preview frame */}
          <div className="mx-auto w-[230px] rounded-[24px] border-2 border-[#2D2D38] bg-[#0D0D12] p-3 shadow-xl">
            <div className="mx-auto mb-2.5 h-1 w-12 rounded-full bg-[#2A2A34]" />
            <div className="flex items-center justify-between border-b border-[#22222A] pb-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#F2F2F2]">
                <Smartphone className="h-3.5 w-3.5 text-pink-400" />
                Mobile Web (390px)
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-emerald-300">
                Responsive
              </span>
            </div>
            <div className="mt-2.5 space-y-2 text-[10.5px]">
              <div className="rounded-lg border border-[#24242C] bg-[#15151C] p-2">
                <div className="font-medium text-[#E5E5EC]">AskFred on Mobile</div>
                <div className="mt-0.5 text-[#8E8E98]">
                  Stream answers &amp; review action items on any viewport.
                </div>
              </div>
              <div className="rounded-lg border border-[#24242C] bg-[#15151C] p-2">
                <div className="font-medium text-[#E5E5EC]">Slide-Over Navigation</div>
                <div className="mt-0.5 text-[#8E8E98]">
                  Full drawer with Meetings, Daily Brief, Tasks &amp; Settings.
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg border border-[#2A2A34] bg-[#18181E] px-3 py-1.5 text-xs font-medium text-[#D4D4DC] hover:bg-[#22222A]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                completeOnboardingReward("mobile_app", {
                  status: "explored",
                  detail: "Responsive mobile web experience previewed (no native app installed)",
                });
                closeModal();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#6136DC]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {mobileExplored ? "Explored (Close)" : "Mark Mobile Explored (+10)"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
