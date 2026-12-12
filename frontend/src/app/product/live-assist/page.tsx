"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare, ShieldAlert, Sparkles, Zap } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const CUE_CARDS = [
  {
    id: "pricing",
    trigger: "Prospect asks: \"How does your free plan work?\"",
    cardTitle: "Free Plan Talking Point",
    points: [
      "Free tier includes full Meetings Library, transcripts, summaries, and AskFred.",
      "Zero payment card required to evaluate the complete workflow.",
    ],
  },
  {
    id: "security",
    trigger: "Prospect asks: \"Where are transcripts stored?\"",
    cardTitle: "Architecture & Privacy Cue",
    points: [
      "Transcripts persist in isolated SQLite storage with backend-only AI credentials.",
      "Users retain full control to edit, export, or delete any meeting record.",
    ],
  },
];

export default function LiveAssistProductPage() {
  const [selectedCue, setSelectedCue] = useState(0);
  const cue = CUE_CARDS[selectedCue] ?? CUE_CARDS[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0620] via-[#1B0E42] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <MessageSquare className="h-3.5 w-3.5" />
                Real-Time Meeting Guidance
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Live Assist
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Walk into every conversation with real-time battle cards, talking points, and
                contextual answers surfaced right when tough questions come up.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Get Started For Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={openRequestDemo}
                  className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Request Demo
                </button>
              </div>

              <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-white/15 bg-[#101016] p-6 text-left">
                <div className="flex flex-wrap gap-2">
                  {CUE_CARDS.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCue(idx)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedCue === idx
                          ? "border-[#7045EA] bg-[#7045EA]/25 text-white"
                          : "border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
                      }`}
                    >
                      {c.cardTitle}
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-white/10 bg-black/50 p-4">
                  <p className="text-xs text-white/55">{cue.trigger}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[#C4B5FD]">
                    <Sparkles className="h-4 w-4" /> {cue.cardTitle}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-white/80">
                    {cue.points.map((pt) => (
                      <li key={pt}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {[
                { icon: <Zap className="h-5 w-5 text-[#A78BFA]" />, title: "Instant Battle Cards", body: "Surface objection handling and product comparisons without switching tabs." },
                { icon: <ShieldAlert className="h-5 w-5 text-amber-300" />, title: "Pre-Call Context", body: "Pair Live Assist with Meeting Prep talking points from past syncs." },
                { icon: <Sparkles className="h-5 w-5 text-emerald-300" />, title: "Post-Call Recap", body: "Automatically fold highlighted moments into your meeting summary." },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                  {item.icon}
                  <h2 className="mt-4 text-base font-semibold text-white">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Show Up Ready For Every Question"
            primaryLabel="Get Started For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
