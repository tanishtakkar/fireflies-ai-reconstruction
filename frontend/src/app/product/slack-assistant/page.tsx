"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  FileSpreadsheet,
  Globe,
  Hash,
  MessageSquare,
  Send,
  Sparkles,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  SingleColumnFaqSection,
  StarryBackdrop,
  type FaqItem,
} from "@/components/marketing/primitives/MarketingPrimitives";
import { SlackIcon } from "@/components/ui/BrandIcons";

const SLACK_CAPABILITIES = [
  {
    id: "notes",
    icon: <MessageSquare className="h-4 w-4" />,
    title: "Send Meeting Notes to Slack",
    desc: "Clear meeting notes delivered in Slack automatically.",
    previewHeader: "Q1 Pipeline Review — Acme Corp",
    previewMeta: "Participants: Rohan Mehta, Sarah Collins, Ankit Verma",
    bullets: [
      "Reviewed current Q1 pipeline health across SMB and Mid-Market segments",
      "Noted a slowdown in outbound conversions compared to last quarter",
      "Key Decision: Shift focus to high-intent inbound leads for the next two weeks",
    ],
  },
  {
    id: "threads",
    icon: <Sparkles className="h-4 w-4" />,
    title: "Summarize Threads",
    desc: "Get the key points from long Slack threads.",
    previewHeader: "Thread Summary · #launch-planning (42 replies)",
    previewMeta: "Summarized by @fireflies.ai",
    bullets: [
      "Agreed to ship the AI Skills showcase on Thursday at 10 AM",
      "Karishma confirmed hero illustrations are finalized",
      "Open item: Chan to sync with Sam on announcement rollout",
    ],
  },
  {
    id: "channels",
    icon: <Hash className="h-4 w-4" />,
    title: "Summarize Channels",
    desc: "Get a quick summary of what happened in a channel.",
    previewHeader: "Daily Channel Digest · #product-eng",
    previewMeta: "Last 24 hours · 3 key themes",
    bullets: [
      "SQLite FTS5 indexing latency verified under 15ms on demo dataset",
      "Design QA signed off on dark matte-black contrast tokens",
      "Release checklist moved to green with 0 open blockers",
    ],
  },
  {
    id: "ask",
    icon: <Globe className="h-4 w-4" />,
    title: "Ask Questions",
    desc: "Get answers across Slack, meetings, email, and workspace docs.",
    previewHeader: "AskFred in Slack · Q4 Sales Targets",
    previewMeta: "Answered from 2 meetings + Q4 Sales Report",
    bullets: [
      "Target Q4 pipeline is on track per Sandeep's Tuesday sync",
      "Pending task: Finalize enterprise security questionnaire by Friday",
      "Source links attached for instant verification",
    ],
  },
];

const HOW_IT_WORKS = [
  {
    step: 0,
    title: "1. Connect the Fireflies Slack App",
    desc: "Configure the Slack Assistant inside your Fireflies workspace settings and choose default channels.",
  },
  {
    step: 1,
    title: "2. Add Fireflies to Channels",
    desc: "Invite @fireflies.ai to project, sales, or engineering channels to automate recap delivery.",
  },
  {
    step: 2,
    title: "3. Tag @fireflies.ai and Ask Anything",
    desc: "Mention Fred in any thread to summarize discussions or pull decisions from past meetings.",
  },
];

const SLACK_FAQS: FaqItem[] = [
  {
    question: "What is an AI Slack assistant?",
    answer:
      "An AI Slack assistant brings your meeting notes, channel digests, and AskFred Q&A directly into your team chat workflows so important context never gets buried.",
  },
  {
    question: "How does an AI Slack assistant get its answers?",
    answer:
      "It queries your persisted workspace meetings, transcripts, summaries, and tasks using SQLite FTS5 and Groq AI tool calling.",
  },
  {
    question: "Can an AI Slack assistant summarize channels and threads?",
    answer:
      "Yes — you can preview channel and thread summarization rules directly in our workspace's Slack Assistant console.",
  },
  {
    question: "Is my Slack data private and secure?",
    answer:
      "In this local reconstruction workspace, all Slack rules and channel configs are stored exclusively in your local SQLite database without external OAuth transmission.",
  },
  {
    question: "Do I need to leave Slack to use the assistant?",
    answer:
      "In production Slack deployments, you tag @fireflies.ai directly inside Slack; in this local demo, you can test the full Slack Assistant configuration at /slack-assistant.",
  },
  {
    question: "Who should use an AI Slack assistant?",
    answer:
      "Distributed product, sales, and engineering teams that want automatic meeting recaps and instant answers inside their team channels.",
  },
];

export default function SlackAssistantProductPage() {
  const [activeCap, setActiveCap] = useState(SLACK_CAPABILITIES[0]!.id);
  const [activeHow, setActiveHow] = useState(0);
  const [slackEnabled, setSlackEnabled] = useState(true);

  const selectedCap =
    SLACK_CAPABILITIES.find((c) => c.id === activeCap) ?? SLACK_CAPABILITIES[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Deep Starry Purple + Slack Thread Mockup) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#09041D] via-[#130A36] to-[#0B0524] px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Meet Fred: Your AI
                <br />
                Slack Assistant
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                Get meeting notes, channel summaries, and proactive answers inside Slack.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/slack-assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Try Slack Assistant
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={openRequestDemo}
                  className="rounded-lg border border-white/15 bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  Request Demo
                </button>
              </div>

              {/* Hero Slack Thread Window */}
              <div className="relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#3E207C] via-[#271559] to-[#120D35] p-6 shadow-2xl sm:p-10">
                <div className="mb-3 flex justify-end">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#E9D5FF]">
                    <Sparkles className="h-3 w-3" />
                    Thread Summary
                  </span>
                </div>
                <div className="mx-auto max-w-lg rounded-xl border border-[#7045EA]/40 bg-[#181224]/95 p-5 text-left shadow-2xl">
                  <div className="mb-4 flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-violet-500/30 text-xs font-bold text-violet-200">
                        K
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Karishma <span className="ml-1 font-normal text-white/40">10:40 AM</span>
                        </p>
                        <p className="mt-0.5 text-xs text-white/75">
                          Yes, that&apos;s the plan. We&apos;ll announce the new AI features with the
                          launch of the Fireflies assistant.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/30 text-xs font-bold text-emerald-200">
                        C
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Chan <span className="ml-1 font-normal text-white/40">10:42 AM</span>
                        </p>
                        <p className="mt-0.5 text-xs text-white/75">
                          Okay, I&apos;ll sync with Sam on the announcement strategy.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white/85">
                      <span className="font-mono text-[#C4B5FD]">@fireflies.ai</span>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-emerald-600 text-white">
                        <Send className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="DESIGNED FOR TEAM CHANNELS · LOCAL WORKSPACE DEMO"
                items={[
                  "Automated Meeting Recaps",
                  "Thread & Channel Digests",
                  "AskFred Cross-Meeting Q&A",
                  "Custom Routing Rules",
                ]}
              />
            </div>
          </section>

          {/* 2. GET VALUE FROM SLACK, FASTER */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Get Value From Slack, Faster
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                Slack moves fast. Important context gets buried. Fireflies Slack assistant helps you
                catch up in minutes, not hours.
              </p>
              <div className="mt-6">
                <Link
                  href="/slack-assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                >
                  Try Slack Assistant
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 4-column interactive selector */}
              <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {SLACK_CAPABILITIES.map((cap) => {
                  const active = cap.id === activeCap;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      onClick={() => setActiveCap(cap.id)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                          : "border-white/10 bg-[#0C0C0F] hover:border-white/20"
                      }`}
                    >
                      <span className="text-[#A78BFA]">{cap.icon}</span>
                      <h3 className="mt-3 text-sm font-semibold text-white">{cap.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/60">{cap.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Preview Card */}
              <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-white/10 bg-[#0E0E13] p-6 text-left">
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7045EA]/25 text-[#C4B5FD]">
                    <SlackIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{selectedCap.previewHeader}</p>
                    <p className="text-[11px] text-white/50">{selectedCap.previewMeta}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2.5 text-xs text-white/80">
                  {selectedCap.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 3. HOW IT WORKS (2-Column Split + Interactive Slack Toggle Card) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  How It Works
                </h2>
                <p className="mt-2 text-sm text-white/65">
                  Fred lives where your team already works.
                </p>
                <div className="mt-5">
                  <Link
                    href="/slack-assistant"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                  >
                    Try Slack Assistant
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-8 divide-y divide-white/10 border-t border-white/10">
                  {HOW_IT_WORKS.map((item) => {
                    const isOpen = activeHow === item.step;
                    return (
                      <div key={item.step}>
                        <button
                          type="button"
                          onClick={() => setActiveHow(item.step)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white transition-colors hover:text-[#C4B5FD]"
                        >
                          <span>{item.title}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-white/50 transition-transform ${
                              isOpen ? "rotate-180 text-[#A78BFA]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-3.5 text-xs leading-relaxed text-white/65">
                            {item.desc}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-[#4C1D95] via-[#2E1065] to-[#1E1B4B] p-8">
                  <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#12111A]/95 p-5 shadow-2xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                          <SlackIcon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">Slack Assistant</p>
                          <p className="text-[11px] text-white/50">Fireflies</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={slackEnabled}
                        aria-label="Toggle Slack Assistant preview"
                        onClick={() => setSlackEnabled((v) => !v)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          slackEnabled ? "bg-[#7045EA]" : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            slackEnabled ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-white/70">
                      Summarize threads, draft follow-ups, emails, and more all inside Slack.
                    </p>
                    <p className="mt-3 text-[11px] font-medium text-[#C4B5FD]">
                      {slackEnabled ? "Active in #general, #sales, #product" : "Paused (click to enable)"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. WHAT TEAMS ASK FRED IN SLACK (Starry Nebula Banner) */}
          <section className="px-4 py-8 sm:px-6 lg:px-8">
            <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1B1248] via-[#120D32] to-[#080714] px-6 py-16 text-center sm:px-10">
              <StarryBackdrop />
              <div className="relative">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  What Teams Ask Fred In Slack
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  Answers pulled from threads and past meetings.
                </p>

                <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      title: "To Summarize Threads & Channels",
                      quote: '"Catch me up on this thread" or "Summarize this channel"',
                    },
                    {
                      title: "To Search Workspace Knowledge",
                      quote: '"What did we agree on for the Q3 pricing rollout?"',
                    },
                    {
                      title: "To Move Work Forward",
                      quote: '"What are the next steps?" or "What did we decide?"',
                    },
                    {
                      title: "To Pull Meeting Context",
                      quote: '"What did sales say re pricing?" or "Did this come up in a meeting?"',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/10 bg-black/35 p-5 backdrop-blur-sm"
                    >
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-white/65">{item.quote}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5. CONTEXT FROM YOUR CONVERSATIONS */}
          <section className="bg-[#0B0B0D] px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Fred Works Best As A Teammate With Context From Your Conversations.
              </h2>
              <div className="mt-6">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                >
                  Open AskFred Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-10 rounded-2xl border border-white/15 bg-gradient-to-br from-[#3B1D7A]/60 via-[#1D123D] to-[#111116] p-5 text-left sm:p-7">
                <div className="space-y-4 rounded-xl border border-white/10 bg-[#14131B] p-5">
                  <div className="text-xs">
                    <span className="font-semibold text-white">Rohan Singh</span>{" "}
                    <span className="text-white/40">12:10 AM</span>
                    <p className="mt-1 text-white/80">
                      <span className="text-[#A78BFA]">@Fireflies</span> Where can I find Q4 sales
                      targets and what are the pending tasks for it?
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#7045EA]/30 bg-[#1B172B] p-3.5 text-xs">
                    <span className="font-semibold text-[#C4B5FD]">Fireflies</span>{" "}
                    <span className="text-white/40">12:10 AM</span>
                    <p className="mt-1 text-white/85">
                      @Rohan Shared this report with Q4 sales targets last week. According to the
                      latest update from @Sandeep we&apos;re almost on target.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-2 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      Q4 Sales Report · CSV
                    </div>
                  </div>
                  <div className="text-xs">
                    <span className="font-semibold text-white">Aza Mathews</span>{" "}
                    <span className="text-white/40">12:12 AM</span>
                    <p className="mt-1 text-white/80">
                      <span className="text-[#A78BFA]">@Fireflies</span> Summarize the key points
                      from the report.
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/50 p-3.5 text-xs text-white/80">
                    <p className="font-semibold text-white">Summary</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-white/70">
                      <li>Noted a slowdown in outbound conversions compared to last quarter</li>
                      <li>Enterprise renewals tracking ahead of Q4 forecast</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. ENTERPRISE-GRADE SECURITY (Emerald Glow) */}
          <DarkEmeraldSecuritySection />

          {/* 7. FAQ (6 items) */}
          <SingleColumnFaqSection items={SLACK_FAQS} />

          {/* 8. BOTTOM CTA */}
          <MarketingBottomCta
            title="Never Fall Behind On Slack Again"
            subtitle="Let Fireflies AI keep you in the loop — get instant meeting recaps and answers right inside Slack."
            primaryLabel="Try Slack Assistant"
            primaryHref="/slack-assistant"
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
