"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Inbox,
  Mail,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Tag,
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

const INBOX_ROWS = [
  { sender: "Maya, Chan", subject: "Re: Feature rollout timeline for Q3", label: "Need Action", tone: "bg-rose-500/20 text-rose-300" },
  { sender: "Elena", subject: "Meeting reschedule — Thursday design sync", label: "Schedule", tone: "bg-emerald-500/20 text-emerald-300" },
  { sender: "Dev Ops", subject: "Deployment update — latest build live", label: "System Alerts", tone: "bg-amber-500/20 text-amber-300" },
  { sender: "Greg from Growth", subject: "Re: Weekly metrics — activation review", label: "Read Only", tone: "bg-sky-500/20 text-sky-300" },
  { sender: "Janice", subject: "Follow-up: Acme Corp proposal feedback", label: "Pending", tone: "bg-violet-500/20 text-violet-300" },
];

const EMAIL_FAQS: FaqItem[] = [
  {
    question: "What is an AI email assistant?",
    answer:
      "An AI email assistant automatically labels incoming threads, drafts context-aware replies from your meetings, and flags follow-ups so nothing slips.",
  },
  {
    question: "How does the Fireflies AI Email Assistant work?",
    answer:
      "It pairs your configured inbox triage rules with meeting summaries and tasks from your workspace. You can configure rules and drafts live at /email-assistant.",
  },
  {
    question: "Can Email Assistant write replies in my own style?",
    answer:
      "Yes — you can review, edit, and adjust tone and custom triage instructions before sending any draft.",
  },
  {
    question: "Does Email Assistant work with Gmail and Outlook?",
    answer:
      "The interface is modeled for Gmail and Outlook workflows. In this local demonstration app, inbox automation rules persist in SQLite without real external OAuth.",
  },
  {
    question: "Is my email data secure and private?",
    answer:
      "All workspace configurations remain inside your local SQLite store with backend-only AI provider credentials.",
  },
  {
    question: "Who is Email Assistant best for?",
    answer:
      "Sales representatives, customer success managers, founders, and executives who spend hours every week triaging follow-ups.",
  },
];

export default function EmailAssistantProductPage() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [setupStep, setSetupStep] = useState(0);
  const [teamTab, setTeamTab] = useState(0);

  const inboxFeatures = [
    {
      icon: <Tag className="h-4 w-4 text-[#A78BFA]" />,
      title: "Auto Label",
      desc: "Use built-in labels, create your own, and spot suspicious emails.",
    },
    {
      icon: <Sparkles className="h-4 w-4 text-[#A78BFA]" />,
      title: "Auto-Draft Replies",
      desc: "Drafts are dropped in the thread, ready for you to review and send.",
    },
    {
      icon: <SlidersHorizontal className="h-4 w-4 text-[#A78BFA]" />,
      title: "Rules",
      desc: "Auto-sort emails by sender, subject, content, or label.",
    },
    {
      icon: <RefreshCw className="h-4 w-4 text-[#A78BFA]" />,
      title: "Follow-Ups",
      desc: "If a thread goes quiet, Fireflies drafts a follow-up so nothing slips.",
    },
  ];

  const teamPersonas = [
    {
      title: "Sales Representatives",
      desc: "No more losing deals to slipped follow-ups or competitors who reply faster than you do.",
      draft: "Hi Max, following up on our Acme kickoff — I've attached the Q3 timeline and security overview we covered.",
    },
    {
      title: "Customer Success",
      desc: "Build the kind of customer relationships that lead to expansion conversations.",
      draft: "Hi Sarah, here's a quick recap of today's onboarding check-in along with the 3 action items for next week.",
    },
    {
      title: "Founders and Executives",
      desc: "Less noise, faster decisions, and more time for the strategic work only you can do.",
      draft: "Thanks for the update — approved on the Q1 hiring plan. Let's review final numbers in Friday's sync.",
    },
  ];

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Deep Starry Purple + Inbox Triage + Floating Reply Composer) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#09041D] via-[#130A36] to-[#0B0524] px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies AI Email Assistant
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Gets hours back in your day. Fireflies sorts your inbox, drafts replies, and flags
                suspicious emails for you.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/email-assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Get Started For Free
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
              <p className="mt-3 text-xs text-white/50">
                Designed for Gmail &amp; Outlook workflows · Interactive workspace demo
              </p>

              {/* Hero Inbox + Floating Drafting Reply Popover */}
              <div className="relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#3C227A] via-[#21124B] to-[#120C2E] p-5 shadow-2xl sm:p-8">
                <div className="rounded-xl bg-white p-4 text-left text-[#111827] shadow-xl sm:p-5">
                  <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
                    <span className="flex items-center gap-2 text-xs font-semibold">
                      <Inbox className="h-4 w-4 text-[#7045EA]" />
                      Inbox · Auto-sorted by Fireflies
                    </span>
                    <span className="text-[11px] font-medium text-[#7045EA]">Drafting Reply…</span>
                  </div>
                  <div className="mt-3 divide-y divide-black/5">
                    {INBOX_ROWS.map((row) => (
                      <div
                        key={row.sender}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-semibold text-[#111827]">{row.sender}</span>
                          <span className="ml-2 text-[#6B7280]">{row.subject}</span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${row.tone}`}
                        >
                          {row.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Draft Reply Popover */}
                <div className="mt-4 rounded-xl border border-[#7045EA]/30 bg-white p-4 text-left text-[#111827] shadow-2xl sm:absolute sm:right-10 sm:top-6 sm:mt-0 sm:w-72">
                  <p className="text-[11px] text-[#6B7280]">To: janice@acme.com</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#1F2937]">
                    Hi Max, we&apos;ve shared your feedback and attached the updated timeline from
                    today&apos;s meeting.
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-3 py-1 text-[11px] font-semibold text-white">
                      <Send className="h-3 w-3" />
                      Send
                    </span>
                    <span className="text-[10px] text-[#7045EA]">Drafted by Fred</span>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="INBOX AUTOMATION · LOCAL WORKSPACE DEMO"
                items={[
                  "Smart Auto-Labeling",
                  "Meeting-Aware Drafts",
                  "Custom Triage Rules",
                  "Follow-Up Reminders",
                ]}
              />
            </div>
          </section>

          {/* 2. YOUR INBOX, HANDLED */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <div className="mx-auto inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#121216] px-4 py-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/20 text-xs font-bold text-rose-300">
                  M
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-xs font-bold text-white">
                  FF
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-xs font-bold text-sky-300">
                  O
                </span>
              </div>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Your Inbox, Handled
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                Come out of back-to-back calls to an organized inbox and replies drafted for you.
              </p>
              <div className="mt-6">
                <Link
                  href="/email-assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                >
                  Configure Email Assistant
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {inboxFeatures.map((f, idx) => (
                  <button
                    key={f.title}
                    type="button"
                    onClick={() => setActiveFeature(idx)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      activeFeature === idx
                        ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                        : "border-white/10 bg-[#0D0D11] hover:border-white/20"
                    }`}
                  >
                    {f.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{f.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{f.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. CONNECT YOUR EMAILS TO YOUR MEETINGS */}
          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Connect Your Emails To Your Meetings
              </h2>
              <p className="mt-2.5 text-sm text-white/65">
                With Fireflies plugged into both your inbox and calls, you always have the full
                story.
              </p>
              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    title: "Daily Briefs",
                    body: "Start your day knowing exactly what needs attention from your meetings, emails, and Slack.",
                  },
                  {
                    title: "Meeting Prep",
                    body: "All the context on people and past discussions, surfaced automatically before your call.",
                  },
                  {
                    title: "Ask Fred Anything",
                    body: "Chat with Fred to search across meetings, summarize discussions, or draft follow-up emails.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-xl border border-white/10 bg-[#0D0D11] p-5">
                    <h3 className="text-sm font-semibold text-white">{c.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/60">{c.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. SETTING UP ONLY TAKES A MINUTE (2-Column Split + Sync Diagram) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Setting Up Only Takes A Minute
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  Configure Email Assistant once and let it organize incoming follow-ups in the
                  background.
                </p>
                <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {[
                    {
                      t: "1. Connect your Inbox",
                      d: "Choose Gmail or Outlook workflow preferences inside the workspace console.",
                    },
                    {
                      t: "2. Configure AI Settings",
                      d: "Enable auto-labeling, draft replies, and custom triage rules persisted in SQLite.",
                    },
                    {
                      t: "3. Review and Send",
                      d: "Inspect every AI-prepared reply before sending — you stay in complete control.",
                    },
                  ].map((s, i) => (
                    <div key={s.t}>
                      <button
                        type="button"
                        onClick={() => setSetupStep(i)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white"
                      >
                        <span>{s.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-white/50 transition-transform ${
                            setupStep === i ? "rotate-180 text-[#A78BFA]" : ""
                          }`}
                        />
                      </button>
                      {setupStep === i && <p className="pb-3.5 text-xs text-white/60">{s.d}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#27272E] via-[#17171D] to-[#0E0E12] p-6 sm:p-8">
                  <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="w-full space-y-3 sm:w-56">
                      <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#111827] shadow">
                        <Mail className="h-4 w-4 text-rose-500" />
                        Gmail · janice@gmail.com
                      </div>
                      <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-[#111827] shadow">
                        <Mail className="h-4 w-4 text-sky-600" />
                        Outlook · Work Inbox
                      </div>
                    </div>
                    <div className="flex flex-col items-center rounded-2xl border border-[#7045EA]/50 bg-[#1B1530] px-6 py-5 text-center shadow-lg">
                      <span className="text-sm font-semibold text-white">Fireflies AI</span>
                      <span className="mt-1 rounded-full bg-[#7045EA] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Syncing…
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-4 border-t border-white/10 pt-4 text-[11px] text-emerald-300">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Demo Workflow Ready
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Revocable Rules
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Local SQLite Storage
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. FOR TEAMS WHO LIVE IN THEIR INBOX */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                For Teams Who Live In Their Inbox
              </h2>
              <p className="mt-2 text-sm text-white/65">
                Get back hours every week to focus on the work you&apos;d rather be doing.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
                {teamPersonas.map((p, i) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => setTeamTab(i)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      teamTab === i
                        ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                        : "border-white/10 bg-[#0D0D11] hover:border-white/20"
                    }`}
                  >
                    <h3 className="text-sm font-semibold text-white">{p.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{p.desc}</p>
                  </button>
                ))}
              </div>

              <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-white/10 bg-gradient-to-br from-[#23154B] to-[#0E0E14] p-6 text-left">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                  Drafted Reply Preview · {teamPersonas[teamTab]?.title}
                </p>
                <p className="mt-3 rounded-xl bg-white p-4 text-xs leading-relaxed text-[#1F2937] shadow">
                  {teamPersonas[teamTab]?.draft}
                </p>
              </div>
            </div>
          </section>

          {/* 6. SECURE AND PRIVATE BY DESIGN */}
          <DarkEmeraldSecuritySection
            title="Secure And Private By Design"
            subtitle="Your inbox contains sensitive information. Fireflies is architected to protect it."
          />

          {/* 7. FAQ (6 items) */}
          <SingleColumnFaqSection items={EMAIL_FAQS} />

          {/* 8. BOTTOM CTA */}
          <MarketingBottomCta
            title="Skim It. Send It. Sorted."
            subtitle="Fireflies Email Assistant makes it easier than ever to stay on top of your inbox."
            primaryLabel="Get Started For Free"
            primaryHref="/email-assistant"
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
