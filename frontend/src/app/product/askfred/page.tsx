"use client";

import Link from "next/link";
import { ArrowRight, Bot, CheckCircle2, Database, MessageSquare, Sparkles } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function AskFredProductPage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#09041E] via-[#160B3B] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <Bot className="h-3.5 w-3.5" />
                Conversational AI Teammate · Powered by Groq
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                AskFred AI
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Ask natural questions across every meeting, transcript, and task — with streaming
                responses, multi-turn context, and confirmation-gated task creation.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Start Chatting With AskFred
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

              <div className="mx-auto mt-12 max-w-2xl space-y-3 rounded-2xl border border-white/15 bg-[#101016] p-6 text-left shadow-2xl">
                <div className="ml-auto max-w-[85%] rounded-2xl bg-[#7045EA]/25 px-4 py-2.5 text-xs text-white">
                  What were the key decisions from our latest kickoff call, and create a follow-up
                  task?
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/60 p-4 text-xs leading-relaxed text-white/80">
                  <p className="flex items-center gap-1.5 font-semibold text-[#C4B5FD]">
                    <Sparkles className="h-3.5 w-3.5" /> AskFred · Grounded in SQLite Transcripts
                  </p>
                  <p className="mt-2">
                    In <strong>Kickoff Call — Fireflies.ai x Acme</strong>, the team confirmed a Q3
                    rollout across 45 seats and prioritized HubSpot CRM &amp; Slack recap syncing.
                  </p>
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Prepared task proposal: &quot;Send security questionnaire to IT lead&quot;
                    (requires explicit confirmation)
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {[
                { icon: <MessageSquare className="h-5 w-5 text-[#A78BFA]" />, title: "Multi-Turn Memory", body: "Ask follow-up questions naturally while preserving full conversation context." },
                { icon: <Database className="h-5 w-5 text-emerald-300" />, title: "12 Allow-Listed Tools", body: "Searches meetings, transcripts, summaries, tasks, and channels securely." },
                { icon: <CheckCircle2 className="h-5 w-5 text-sky-300" />, title: "Human-in-the-Loop Writes", body: "Always asks for explicit confirmation before creating or modifying records." },
              ].map((c) => (
                <div key={c.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                  {c.icon}
                  <h2 className="mt-4 text-base font-semibold text-white">{c.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{c.body}</p>
                </div>
              ))}
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Put Every Conversation At Your Fingertips"
            primaryLabel="Get Started For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="purple-blue-gradient"
          />
        </>
      )}
    </MarketingShell>
  );
}
