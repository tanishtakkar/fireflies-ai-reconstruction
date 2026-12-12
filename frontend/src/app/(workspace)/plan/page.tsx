"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Info } from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Free",
    tagline: "For individuals starting with Fireflies",
    monthly: "$0",
    annual: "$0",
    sub: "Free forever",
    current: true,
    popular: false,
    highlights: ["Unlimited transcription*", "AI summaries & search", "400 minutes of storage/team"],
    features: [
      "Record Zoom, GMeet, MS Teams, more",
      "Transcription in 100+ languages",
      "Real-time notes & live transcriptions",
      "FTS5 Meeting search",
      "AskFred — AI assistant",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Best suited for individuals and small teams",
    monthly: "$10",
    annual: "$7",
    sub: "Per seat/month (reference pricing)",
    current: false,
    popular: false,
    highlights: ["Unlimited transcription", "Unlimited AI summaries", "8,000 mins of storage/seat"],
    features: [
      "Capture meeting video",
      "Download transcripts & summaries",
      "Personal Assistant & Daily Brief",
      "Email Assistant",
      "Action items & Task Manager",
    ],
  },
  {
    id: "business",
    name: "Business",
    tagline: "Manage your fast growing team or business",
    monthly: "$19",
    annual: "$13.30",
    sub: "Per seat/month (reference pricing)",
    current: false,
    popular: true,
    highlights: ["Unlimited transcription", "Unlimited AI summaries", "Unlimited storage"],
    features: [
      "Multi-language mode",
      "Conversation intelligence",
      "Team analytics (For admins)",
      "Unlimited public & private channels",
      "User groups",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For advanced security, control & support",
    monthly: "$39",
    annual: "$27.30",
    sub: "Per seat/month (reference pricing)",
    current: false,
    popular: false,
    highlights: ["Unlimited transcription", "Unlimited AI summaries", "Unlimited storage"],
    features: [
      "Rules engine",
      "Super admin role",
      "Custom data retention",
      "Transcript + Summary only mode",
      "Dedicated onboarding program",
    ],
  },
];

/**
 * Informational Plan Comparison Page matching screenshot-2026-12-12-134113.png.
 * Strictly honors the 100% Free-Access Guarantee: ZERO credit card, CVC, or checkout forms.
 */
export default function PlanPage() {
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  return (
    <div className="h-full overflow-y-auto bg-[#111111] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#F2F2F2]">
            You are on the <span className="text-violet-400">Free</span> plan
          </h1>
          <p className="mt-1.5 text-xs text-[#A0A0A0]">
            Informational tier comparison only — all core workspace features are unlocked for free
            with zero payment or card required.
          </p>

          {/* Monthly / Annual Toggle */}
          <div className="mt-5 inline-flex items-center rounded-xl border border-[#262626] bg-[#161616] p-1 text-xs">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded-lg px-4 py-1.5 font-semibold transition-colors ${
                billing === "monthly" ? "bg-[#252836] text-white" : "text-[#A0A0A0] hover:text-white"
              }`}
            >
              MONTHLY
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 font-semibold transition-colors ${
                billing === "annual" ? "bg-[#252836] text-white" : "text-[#A0A0A0] hover:text-white"
              }`}
            >
              ANNUAL
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                40% OFF
              </span>
            </button>
          </div>
        </div>

        {infoBanner && (
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0" />
              {infoBanner}
            </span>
            <Link
              href="/dashboard"
              className="shrink-0 font-semibold text-white underline"
            >
              Return to Dashboard
            </Link>
          </div>
        )}

        {/* 4-Column Plan Grid (screenshot-134113) */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 ${
                plan.popular
                  ? "border-violet-500/50 bg-[#171724]"
                  : "border-[#252525] bg-[#161616]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-lg font-bold text-violet-300">
                    <span>{plan.name}</span>
                    {plan.current && <CheckCircle2 className="h-4 w-4 text-violet-400" />}
                  </div>
                  {plan.popular && (
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                      MOST POPULAR
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">{plan.tagline}</p>

                <div className="mt-5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-white">
                      {billing === "annual" ? plan.annual : plan.monthly}
                    </span>
                    {billing === "annual" && plan.monthly !== "$0" && (
                      <span className="text-sm text-[#707070] line-through">{plan.monthly}</span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-[#A0A0A0]">{plan.sub}</div>
                </div>

                <ul className="mt-5 space-y-2 border-b border-[#252525] pb-4 text-xs text-[#D4D4D4]">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-4 space-y-2 text-xs text-[#B5B5B5]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#707070]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                {plan.current ? (
                  <div className="w-full rounded-lg border border-[#2E2E2E] bg-[#1D1D1D] py-2.5 text-center text-xs font-semibold text-[#A0A0A0]">
                    Current Plan
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setInfoBanner(
                        `${plan.name} is shown for reference only. Payment collection is disabled — all meeting, search, AI Skill, and export features are already unlocked on your Free Forever workspace.`,
                      )
                    }
                    className="w-full rounded-lg bg-[#7045EA] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6237DC]"
                  >
                    Learn About {plan.name}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
