"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  Mail,
  MessageSquare,
  Search,
  Sparkles,
} from "lucide-react";
import { CapabilityTrustStrip } from "@/components/marketing/primitives/MarketingPrimitives";

const REMEMBER_TABS = [
  {
    id: "notetaker",
    title: "AI Notetaker",
    desc: "Fred records, transcribes, & summarizes meetings with notes, decisions, & action items.",
    cardTitle: "Marketing Sync",
    cardTime: "Nov 1, 11:00",
    sectionLabel: "Priorities",
    bullets: [
      "Q4 Campaigns: Finalize the key campaigns and creative direction.",
      "Ad Creatives: Team will work on new variations based on the data.",
      "Launch Timeline: All teams to share their timelines and dependencies.",
    ],
  },
  {
    id: "email",
    title: "Email Assistant",
    desc: "Fred catches you up on email, drafts replies, sorts your inbox, and tracks follow-ups.",
    cardTitle: "Inbox Follow-Up · Acme Corp",
    cardTime: "Auto-Drafted · Just now",
    sectionLabel: "Suggested Reply",
    bullets: [
      "Attached the Q3 rollout timeline and security summary from today's call.",
      "Confirmed next Thursday for IT review and HubSpot CRM sync setup.",
      "Ready for your review before sending.",
    ],
  },
  {
    id: "slack",
    title: "Slack Assistant",
    desc: "Fred summarizes busy channels, posts meeting recaps, and answers team questions in Slack.",
    cardTitle: "#product-launch · Thread Digest",
    cardTime: "Posted by @fireflies.ai",
    sectionLabel: "Key Decisions",
    bullets: [
      "Hero visual refresh signed off for desktop and mobile viewports.",
      "Playwright regression checks green across all core workspace flows.",
      "Next step: Publish changelog note to #announcements.",
    ],
  },
];

export function FredHomepageSections() {
  const [activeRemember, setActiveRemember] = useState(REMEMBER_TABS[0]!.id);
  const selectedRemember =
    REMEMBER_TABS.find((t) => t.id === activeRemember) ?? REMEMBER_TABS[0]!;

  return (
    <>
      {/* 2. CAPABILITY TRUST STRIP (Directly below Meet Fred Hero) */}
      <section className="bg-gradient-to-b from-[#0E0720] to-[#08080A] px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <CapabilityTrustStrip
            eyebrow="BUILT FOR EVERY TEAM CONVERSATION · LOCAL FULL-STACK DEMO"
            items={[
              "Zoom · Google Meet · Teams",
              "Slack · Gmail · Outlook",
              "HubSpot · Salesforce · Linear",
              "Groq AskFred · SQLite FTS5",
            ]}
            className="mt-0 border-t-0 pt-2"
          />
        </div>
      </section>

      {/* 3. FRED REMEMBERS. NEVER RE-EXPLAIN. */}
      <section className="bg-[#08080A] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Fred Remembers. Never Re-Explain.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
              Fred keeps the context from every meeting, so you never have to repeat yourself.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-8 rounded-3xl border border-white/10 bg-[#0E0E12] p-6 lg:grid-cols-12 lg:p-10">
            {/* Left Interactive 3-Item Selector */}
            <div className="space-y-3 lg:col-span-5">
              {REMEMBER_TABS.map((tab) => {
                const active = tab.id === activeRemember;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveRemember(tab.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                        : "border-white/[0.06] bg-transparent hover:border-white/15 hover:bg-white/[0.02]"
                    }`}
                  >
                    <h3 className="text-sm font-semibold text-white">{tab.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{tab.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Right Purple-Lit Frosted Card */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#23338C] via-[#2B1B68] to-[#130C28] p-6 shadow-2xl sm:p-8">
                <div className="rounded-xl border border-white/15 bg-[#121122]/85 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {selectedRemember.cardTitle}
                      </p>
                      <p className="text-[11px] text-white/50">{selectedRemember.cardTime}</p>
                    </div>
                    <span className="rounded-md bg-[#7045EA]/25 px-2 py-0.5 text-[10px] font-semibold text-[#C4B5FD]">
                      Fred Context
                    </span>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-[#C4B5FD]">
                    {selectedRemember.sectionLabel}
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-white/80">
                    {selectedRemember.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FRED WORKS WHILE YOU FOCUS. (Reversed 2-Column Automation Showcase) */}
      <section className="bg-[#050507] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Fred Works While You Focus.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
              Automate morning digests, meeting prep, task extraction, and follow-up drafts across
              your workspace.
            </p>
            <div className="mt-5">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
              >
                Get Started For Free
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Blue-Purple Automation Activity Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-white/15 bg-gradient-to-b from-[#233796] via-[#271F6A] to-[#120E24] p-6 shadow-2xl">
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0E0E14]/90 p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-xs font-semibold text-white">Fred Automation Queue</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Active
                    </span>
                  </div>
                  {[
                    { icon: <Calendar className="h-3.5 w-3.5 text-sky-300" />, title: "Daily Brief Ready", sub: "3 meetings summarized · 8 open tasks" },
                    { icon: <Mail className="h-3.5 w-3.5 text-rose-300" />, title: "Follow-Up Email Drafted", sub: "Kickoff Call — Fireflies.ai x Acme" },
                    { icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />, title: "Action Items Synced", sub: "Assigned to Sarah, Marcus & Elena" },
                  ].map((row) => (
                    <div
                      key={row.title}
                      className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3.5 py-3"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/50">
                        {row.icon}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">{row.title}</p>
                        <p className="text-[11px] text-white/55">{row.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 4-Item Stacked Capabilities */}
            <div className="space-y-5 lg:col-span-6">
              {[
                {
                  title: "Daily Briefs Every Morning",
                  body: "Start each day knowing your upcoming meetings, priorities, and pending follow-ups.",
                },
                {
                  title: "Automated Meeting Prep",
                  body: "Walk into every call with talking points and history from prior conversations.",
                },
                {
                  title: "AI Skills & Custom Playbooks",
                  body: "Run BANT, MEDDIC, or custom engineering prompts across every transcript.",
                },
                {
                  title: "Instant Task Capture",
                  body: "Convert spoken commitments into tracked tasks linked directly to their timestamp.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="border-l-2 border-white/10 pl-4 transition-colors hover:border-[#7045EA]"
                >
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. TALK TO FRED WHENEVER YOU WANT. */}
      <section className="bg-black px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Talk to Fred Whenever You Want.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            Ask conversational questions across all your meetings, transcripts, and tasks — powered
            by streaming Groq AI inside your workspace.
          </p>
          <div className="mt-6">
            <Link
              href="/product/askfred"
              className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
            >
              Explore AskFred
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Bot className="h-4 w-4 text-[#A78BFA]" />,
                title: "Ask Across Meetings",
                body: "Get instant answers grounded in your actual transcripts and summaries.",
              },
              {
                icon: <Search className="h-4 w-4 text-sky-300" />,
                title: "Find Any Decision",
                body: "Locate exact speaker quotes, timelines, and commitments in seconds.",
              },
              {
                icon: <FileText className="h-4 w-4 text-emerald-300" />,
                title: "Draft Content Fast",
                body: "Turn calls into follow-up emails, briefs, and campaign recaps.",
              },
              {
                icon: <MessageSquare className="h-4 w-4 text-amber-300" />,
                title: "Create Tasks Safely",
                body: "Prepare tasks from chat with explicit confirmation before writing.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-[#0D0D11] p-5 transition-colors hover:border-[#7045EA]/40"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/60">
                  {card.icon}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/60">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-[11px] text-white/60">
            <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
            Works with 12 allow-listed workspace tools · Free Plan included
          </div>
        </div>
      </section>
    </>
  );
}
