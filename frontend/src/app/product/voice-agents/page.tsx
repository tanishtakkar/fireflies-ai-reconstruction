"use client";

import Link from "next/link";
import { ArrowRight, Headphones, Mic, PhoneCall, Sparkles } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function VoiceAgentsProductPage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0520] via-[#190C3E] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <Headphones className="h-3.5 w-3.5" />
                Conversational AI Voice Agents
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Voice Agents
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Design, configure, and simulate conversational Voice Agents for discovery screening,
                recruiting intake, and customer check-ins directly in your workspace.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Build A Voice Agent Free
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
            </div>
          </section>

          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {[
                { icon: <Sparkles className="h-5 w-5 text-[#A78BFA]" />, title: "Conversational Builder", body: "Describe your agent's goal in plain English to scaffold instructions and voice profile." },
                { icon: <PhoneCall className="h-5 w-5 text-emerald-300" />, title: "Lead & Candidate Screening", body: "Capture structured BANT or interview criteria automatically on every call." },
                { icon: <Mic className="h-5 w-5 text-sky-300" />, title: "Interactive Simulation", body: "Test agent responses locally inside the workspace without external telephony billing." },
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
            title="Scale Discovery & Intake With Voice Agents"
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
