"use client";

import Link from "next/link";
import { ArrowRight, Code2, Cpu, Sparkles, Workflow } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function FredBotsProductPage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0520] via-[#170C3F] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <Sparkles className="h-3.5 w-3.5" />
                FredBots &amp; AI Skills Automation
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                FredBots &amp; AI Skills
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Run custom AI Skills on every call to extract BANT scorecards, engineering RFC
                decisions, bug trackers, and follow-up drafts automatically.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Build Your First AI Skill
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

          <section id="engineering" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-2xl font-semibold text-white sm:text-3xl">
                Custom Automation For Product &amp; Engineering Teams
              </h2>
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    icon: <Code2 className="h-5 w-5 text-[#A78BFA]" />,
                    title: "Engineering Standup & RFC Skills",
                    body: "Extract blockers, architecture decisions, and sprint owners from technical syncs.",
                  },
                  {
                    icon: <Workflow className="h-5 w-5 text-emerald-300" />,
                    title: "2-Step Custom Skill Wizard",
                    body: "Define your prompt, output format, and channel triggers inside the workspace.",
                  },
                  {
                    icon: <Cpu className="h-5 w-5 text-sky-300" />,
                    title: "Runs Across Any Transcript",
                    body: "Execute saved skills on existing meetings and persist structured outputs in SQLite.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                    {c.icon}
                    <h3 className="mt-4 text-base font-semibold text-white">{c.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">{c.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Automate Repetitive Post-Meeting Work"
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
