"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  FileText,
  Film,
  Mic,
  Pause,
  Scissors,
  ScreenShare,
  Sparkles,
  Video,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  SingleColumnFaqSection,
  StarryBackdrop,
  type FaqItem,
} from "@/components/marketing/primitives/MarketingPrimitives";
import { useSubmitDemoRequest } from "@/hooks/useCompare3Api";

const RECORD_STEPS = [
  {
    id: "record",
    title: "Record anything",
    desc: "A tab, a window, your whole screen, or just your camera.",
    previewTitle: "Browser Tab · Sales Playbook",
    previewNote: "1080p capture · Tab + System Audio enabled",
    badge: "REC 01:24",
  },
  {
    id: "explain",
    title: "Explain it like you're there",
    desc: "Turn on your camera and mic and talk people through it.",
    previewTitle: "Presenter PiP + Voice Track",
    previewNote: "Camera bubble positioned bottom-right with live mic level",
    badge: "CAM + MIC",
  },
  {
    id: "notes",
    title: "Notes and transcript",
    desc: "Every clip gets its own video page with notes and a transcript, just like a meeting.",
    previewTitle: "Auto-Generated Summary & Transcript",
    previewNote: "Timestamped chapters + searchable FTS5 transcript segments",
    badge: "AI NOTES",
  },
  {
    id: "trim",
    title: "Trim and share",
    desc: "Cut out what you don't need, then share the link with anyone.",
    previewTitle: "Trim Timeline · 00:08 → 02:51",
    previewNote: "One-click workspace link ready for teammates",
    badge: "SHARE LINK",
  },
];

const GUIDE_TABS = [
  {
    id: "walkthrough",
    title: "Feature walkthroughs",
    desc: "Show your team how a new feature works.",
    steps: [
      "1. Open the Meetings Library and filter by custom channel.",
      "2. Select any meeting to inspect synchronized transcript & summary.",
      "3. Click Share or export action items directly to Tasks.",
    ],
  },
  {
    id: "bug",
    title: "Bug reports",
    desc: "Show exactly what went wrong instead of describing it.",
    steps: [
      "1. Capture the browser tab reproducing the date-range filter edge case.",
      "2. Fred extracts console context and timestamps the exact step.",
      "3. Share the structured reproduction guide directly in Engineering.",
    ],
  },
  {
    id: "design",
    title: "Design feedback",
    desc: "Talk through your comments right on the screen.",
    steps: [
      "1. Walk through desktop and mobile hero spacing in under two minutes.",
      "2. Auto-convert spoken critiques into a prioritized checklist.",
      "3. Assign follow-up items to owners with timestamps.",
    ],
  },
  {
    id: "sop",
    title: "Training and SOPs",
    desc: "Record how you do something and get a guide your team can follow.",
    steps: [
      "1. Record your weekly CRM hygiene or onboarding workflow once.",
      "2. Fred turns spoken steps into a clean, repeatable SOP document.",
      "3. Store in your team channel for new hires to search anytime.",
    ],
  },
];

const CLIPS_FAQS: FaqItem[] = [
  {
    question: "What is Fireflies.ai Clips?",
    answer:
      "Fireflies Clips is an upcoming browser screen-recording workflow where every clip automatically receives AI notes, a searchable transcript, and a step-by-step guide.",
  },
  {
    question: "Is Fireflies.ai Clips free?",
    answer:
      "Yes — it is planned to work across every tier including the Free Plan. Join the waitlist on this page to record your interest in our local SQLite database.",
  },
  {
    question: "How do I record my screen in Chrome?",
    answer:
      "Once launched, you click Screen Recording from the Chrome extension, pick a tab, window, or full screen, and start talking.",
  },
  {
    question: "Can I record my screen and camera at the same time?",
    answer:
      "Yes, picture-in-picture webcam capture sits cleanly in the corner alongside your screen recording.",
  },
  {
    question: "Can I record system audio?",
    answer:
      "Tab and system audio capture is supported alongside microphone narration.",
  },
  {
    question: "Can I edit a recording?",
    answer:
      "You can trim the start, end, or pauses before sharing your clip link.",
  },
  {
    question: "Can Fred turn a screen recording into a step-by-step guide?",
    answer:
      "Yes — Fred extracts key steps, action items, and SOP sections directly from your narration and transcript.",
  },
  {
    question: "Does Clips work on desktop, and when can I get it?",
    answer:
      "Clips is currently in waitlist preview. Submit your work email above or below to save a persisted waitlist request.",
  },
];

function WaitlistInlineForm({ idPrefix }: { idPrefix: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const submitMutation = useSubmitDemoRequest();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setErrorMsg("Please enter a valid work email address.");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setErrorMsg("");
    try {
      await submitMutation.mutateAsync({
        email: trimmed,
        source: "clips_waitlist",
      });
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMsg("Could not save waitlist request right now. Please try again.");
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-md">
      {status === "success" ? (
        <div
          role="status"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          You&apos;re on the Fireflies Clips waitlist! Request saved.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor={`${idPrefix}-email`} className="sr-only">
            Work email for Fireflies Clips waitlist
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@work.com"
            className="h-11 flex-1 rounded-lg border border-white/15 bg-black/75 px-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#7045EA] focus:outline-none focus:ring-2 focus:ring-[#7045EA]/40"
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className="h-11 shrink-0 rounded-lg bg-[#7045EA] px-5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4] disabled:opacity-60"
          >
            {status === "submitting" ? "Joining…" : "Join Waitlist"}
          </button>
        </form>
      )}
      {status === "error" && errorMsg && (
        <p className="mt-2 text-xs text-rose-300">{errorMsg}</p>
      )}
    </div>
  );
}

export default function FirefliesClipsPage() {
  const [activeRecordStep, setActiveRecordStep] = useState(RECORD_STEPS[0]!.id);
  const [activeGuideTab, setActiveGuideTab] = useState(GUIDE_TABS[0]!.id);

  const selectedRecord =
    RECORD_STEPS.find((s) => s.id === activeRecordStep) ?? RECORD_STEPS[0]!;
  const selectedGuide =
    GUIDE_TABS.find((t) => t.id === activeGuideTab) ?? GUIDE_TABS[0]!;

  return (
    <MarketingShell
      showAnnouncementBar={false}
      headerPrimaryCtaLabel="Join Waitlist"
      headerPrimaryCtaHref="#waitlist"
    >
      {() => (
        <>
          {/* 1. HERO (Starry Cobalt-Blue Gradient + Waitlist + Screen-Recording Mockup) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#172554] via-[#1E3A8A]/85 to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Clips
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Free screen recording on Chrome. Record, share a link, and every clip comes with
                notes and a step-by-step guide.
              </p>

              <WaitlistInlineForm idPrefix="hero-clips" />
              <p className="mt-3 text-xs text-white/55">
                Coming soon. Works on every plan, including free.
              </p>

              {/* Hero Screen-Recording UI Preview (Sales Playbook + Presenter PiP + Recording Bar) */}
              <div className="relative mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#0F1E3F] via-[#132956] to-[#0A1024] p-4 shadow-2xl sm:p-6">
                <div className="flex items-center justify-between pb-3 text-[11px] text-white/60">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span>Sat Nov 15 · 9:41 AM</span>
                </div>

                {/* Inner App Window: Sales Playbook */}
                <div className="rounded-xl border border-white/10 bg-[#111319] p-5 text-left">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7045EA]/25 text-[#C4B5FD]">
                      <Film className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-white">Sales Playbook</h2>
                      <p className="text-[11px] text-white/50">
                        Active Deals · Pipeline overview captured with Fireflies Clips
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="border-b border-white/10 text-white/45">
                        <tr>
                          <th className="py-2 pr-4 font-medium">Deal Name</th>
                          <th className="py-2 pr-4 font-medium">Stage</th>
                          <th className="py-2 pr-4 font-medium">Value</th>
                          <th className="py-2 font-medium">Owner</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-white/80">
                        {[
                          { name: "Acme Co — Expansion", stage: "Proposal", val: "$48,000", owner: "Sarah W." },
                          { name: "Orbit — Team Rollout", stage: "Negotiation", val: "$72,000", owner: "Marcus C." },
                          { name: "Northstar — Annual Renewal", stage: "Closed Won", val: "$96,000", owner: "Elena R." },
                          { name: "Lumen — Pilot Program", stage: "Discovery", val: "$24,000", owner: "Priya N." },
                        ].map((row) => (
                          <tr key={row.name}>
                            <td className="py-2 pr-4 font-medium text-white">{row.name}</td>
                            <td className="py-2 pr-4">
                              <span className="rounded-full bg-[#7045EA]/20 px-2 py-0.5 text-[10px] text-[#C4B5FD]">
                                {row.stage}
                              </span>
                            </td>
                            <td className="py-2 pr-4 text-white/70">{row.val}</td>
                            <td className="py-2 text-white/60">{row.owner}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Bottom-Right Presenter PiP + Recording Control Pill */}
                <div className="mt-4 flex flex-col items-end gap-2 sm:absolute sm:bottom-6 sm:right-6 sm:mt-0">
                  <div className="flex h-24 w-36 flex-col items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-[#2A223D] to-[#14141A] p-2 text-center shadow-xl">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7045EA]/30 text-sm font-semibold text-white">
                      SW
                    </div>
                    <span className="mt-1.5 text-[10px] text-white/70">Presenter Camera PiP</span>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/85 px-3 py-1.5 text-[11px] text-white shadow-lg">
                    <Pause className="h-3 w-3 text-white/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="font-mono text-xs">03:09</span>
                    <Mic className="h-3 w-3 text-white/70" />
                    <Video className="h-3 w-3 text-white/70" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. HIT RECORD. TALK IT THROUGH. SHARE. */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Hit Record. Talk It Through. Share.
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Just add the Fireflies Chrome extension and click Screen Recording.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-white/10 bg-[#0A0A0D] p-6 lg:grid-cols-12 lg:p-8">
                {/* Left Dynamic Preview Stage */}
                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-br from-[#141224] via-[#101018] to-[#0A0A0D] p-6 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD]">
                      <ScreenShare className="h-3.5 w-3.5" />
                      {selectedRecord.badge}
                    </span>
                    <Scissors className="h-4 w-4 text-white/40" />
                  </div>
                  <div className="my-10">
                    <h3 className="text-lg font-semibold text-white">
                      {selectedRecord.previewTitle}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {selectedRecord.previewNote}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-[11px] text-white/60">
                    <FileText className="h-3.5 w-3.5 text-[#A78BFA]" />
                    <span>Synchronized transcript &amp; AI chapter summary included</span>
                  </div>
                </div>

                {/* Right 4-Item Stacked Selector */}
                <div className="space-y-3 lg:col-span-5">
                  {RECORD_STEPS.map((step) => {
                    const active = step.id === activeRecordStep;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveRecordStep(step.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                            : "border-white/[0.06] bg-white/[0.02] hover:border-white/15"
                        }`}
                      >
                        <h3 className="text-sm font-semibold text-white">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-white/60">{step.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 3. TURN ANY RECORDING INTO A GUIDE */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Turn Any Recording Into A Guide
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm text-white/65">
                Once you&apos;ve recorded, Fred, your AI teammate from Fireflies, can turn it into a
                step-by-step guide or SOP.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {GUIDE_TABS.map((tab) => {
                  const active = tab.id === activeGuideTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveGuideTab(tab.id)}
                      className={`border-t-2 pt-4 text-left transition-colors ${
                        active ? "border-[#7045EA]" : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <h3 className="text-sm font-semibold text-white">{tab.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/60">{tab.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Generated Step-by-Step Guide Preview */}
              <div className="mt-8 rounded-2xl border border-white/10 bg-[#0D0D11] p-6 text-left">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
                  <Sparkles className="h-4 w-4" />
                  <span>Generated Guide · {selectedGuide.title}</span>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                  {selectedGuide.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg border border-white/[0.06] bg-black/50 px-4 py-2.5 text-xs"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 4. ENTERPRISE-GRADE SECURITY */}
          <DarkEmeraldSecuritySection variant="matte" />

          {/* 5. FAQ (8 items) */}
          <SingleColumnFaqSection items={CLIPS_FAQS} />

          {/* 6. BOTTOM WAITLIST CARD */}
          <section id="waitlist" className="bg-black px-4 pb-20 pt-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-[#0F0F13] px-6 py-14 text-center sm:py-16">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Join the Waitlist
              </h2>
              <p className="mx-auto mt-2.5 max-w-md text-sm text-white/65">
                Be first to try Fireflies Clips. It is part of Fireflies, so there&apos;s no
                separate tool to pay for.
              </p>
              <WaitlistInlineForm idPrefix="footer-clips" />
            </div>
          </section>
        </>
      )}
    </MarketingShell>
  );
}
