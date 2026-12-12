"use client";

import Link from "next/link";
import { ArrowRight, CheckSquare, FileText, Mic, NotebookPen, Search, Sparkles } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function AiNotetakerProductPage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0520] via-[#150C3A] to-black px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <NotebookPen className="h-3.5 w-3.5" />
                Core Capture Platform
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies AI Notetaker
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Transcribe, summarize, search, and analyze every conversation automatically — with
                speaker labels, timestamps, AI summaries, and linked action items.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 hover:bg-[#5E35D4]"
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

              <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 rounded-2xl border border-white/15 bg-[#101016] p-6 text-left md:grid-cols-12">
                <div className="rounded-xl border border-white/10 bg-black/50 p-4 md:col-span-6">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD]">
                    <Sparkles className="h-3.5 w-3.5" /> AI Meeting Summary
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">Q3 Product &amp; GTM Kickoff</p>
                  <ul className="mt-3 space-y-2 text-xs text-white/75">
                    <li>• Confirmed rollout timeline across 45 pilot seats</li>
                    <li>• Prioritized HubSpot &amp; Slack recap automation for week 1</li>
                    <li>• Action Item: Share security architecture brief by Thursday</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-4 md:col-span-6">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <FileText className="h-3.5 w-3.5" /> Synchronized Transcript
                  </p>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-white">Sarah</span>{" "}
                      <span className="font-mono text-[10px] text-[#A78BFA]">00:53</span>
                      <p className="text-white/70">
                        We&apos;re aiming for a seamless onboarding experience with automatic
                        action-item tracking.
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-white">Marcus</span>{" "}
                      <span className="font-mono text-[10px] text-[#A78BFA]">01:18</span>
                      <p className="text-white/70">
                        Let&apos;s connect Slack and Calendar first so every weekly sync is captured.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="FULL-STACK MEETING INTELLIGENCE · AVAILABLE IN WORKSPACE"
                items={[
                  "Interactive Transcripts",
                  "AI Summaries & Decisions",
                  "SQLite FTS5 Search",
                  "Task Extraction",
                ]}
              />
            </div>
          </section>

          <section id="use-cases" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-2xl font-semibold text-white sm:text-3xl">
                Built For Meetings, Interviews, and Podcasting
              </h2>
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    icon: <Mic className="h-5 w-5 text-[#A78BFA]" />,
                    title: "Podcasting & Media",
                    body: "Import episode transcripts, pull quotable soundbites with timestamps, and draft show notes fast.",
                  },
                  {
                    icon: <Search className="h-5 w-5 text-emerald-300" />,
                    title: "Instant Full-Text Search",
                    body: "Locate any phrase, speaker, or decision across your entire meetings library in milliseconds.",
                  },
                  {
                    icon: <CheckSquare className="h-5 w-5 text-sky-300" />,
                    title: "Linked Action Items",
                    body: "Convert spoken commitments into persisted tasks linked straight back to the source meeting.",
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                    {item.icon}
                    <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Never Take Manual Meeting Notes Again"
            subtitle="Sign up free to explore the Meetings Library, transcript editor, and AskFred."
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
