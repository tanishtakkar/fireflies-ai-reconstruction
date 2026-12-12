"use client";

import { useState, type MouseEvent } from "react";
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
  Users,
  Video,
} from "lucide-react";
import { ZoomIcon } from "@/components/ui/BrandIcons";
import { CapabilityTrustStrip } from "@/components/marketing/primitives/MarketingPrimitives";
import { FredFindsAnswersSection } from "@/components/marketing/FredFindsAnswersSection";

interface RememberItem {
  id: string;
  title: string;
  desc: string;
  cardTitle: string;
  cardTime: string;
  sectionLabel: string;
  bullets: { lead: string; rest: string }[];
}

const REMEMBER_TABS: RememberItem[] = [
  {
    id: "notetaker",
    title: "AI Notetaker",
    desc: "Fred records, transcribes, & summarizes meetings with notes, decisions, & action items.",
    cardTitle: "Marketing Sync",
    cardTime: "Nov 1, 11:00",
    sectionLabel: "Priorities",
    bullets: [
      { lead: "Q4 Campaigns:", rest: "Finalize the key campaigns and creative direction." },
      { lead: "Ad Creatives:", rest: "Team will work on new variations based on the data." },
    ],
  },
  {
    id: "email",
    title: "Email Assistant",
    desc: "Fred catches you up on email, drafts replies, sorts your inbox, and tracks follow-ups.",
    cardTitle: "Inbox Recap",
    cardTime: "Today, 09:30",
    sectionLabel: "Drafted Follow-Ups",
    bullets: [
      { lead: "Acme Kickoff:", rest: "Attached Q3 timeline and security architecture overview." },
      { lead: "Design Sync:", rest: "Confirmed Thursday review for updated landing page assets." },
    ],
  },
  {
    id: "slack",
    title: "Slack Assistant",
    desc: "Tag Fred in Slack. He answers, catches people up, and suggests next steps.",
    cardTitle: "#product-launch",
    cardTime: "Thread Summary · 2m ago",
    sectionLabel: "Key Decisions",
    bullets: [
      { lead: "Release Scope:", rest: "Hero showcase and onboarding checklist approved for launch." },
      { lead: "Next Steps:", rest: "Share changelog recap and verify mobile responsive layout." },
    ],
  },
  {
    id: "talk",
    title: "Fireflies Talk",
    desc: "Fred turns your voice into clean text anywhere you work, with free unlimited dictation.",
    cardTitle: "Voice Dictation",
    cardTime: "Clean Text · Ready",
    sectionLabel: "Captured Note",
    bullets: [
      { lead: "Client Update:", rest: "Sharing the revised Q4 priorities ahead of tomorrow's call." },
      { lead: "Action Items:", rest: "Assign launch timeline review to Sarah and Marcus." },
    ],
  },
];

export function FredHomepageSections() {
  const [activeRemember, setActiveRemember] = useState(REMEMBER_TABS[0]!.id);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const selectedRemember =
    REMEMBER_TABS.find((t) => t.id === activeRemember) ?? REMEMBER_TABS[0]!;

  const handleStagePointer = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({
      rx: Number((-y * 3).toFixed(2)),
      ry: Number((x * 3).toFixed(2)),
    });
  };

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

      {/* 3. FRED REMEMBERS. NEVER RE-EXPLAIN. (Matched to Original Reference) */}
      <section
        id="fred-remembers"
        className="bg-[#0A0A0D] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-[1160px]">
          {/* Single-line desktop heading + restrained 2-line intro */}
          <div>
            <h2 className="text-[28px] font-medium leading-[1.18] tracking-[-0.025em] text-[#F3F3F5] sm:text-[34px] lg:text-[38px]">
              Fred Remembers. Never Re-Explain.
            </h2>
            <p className="mt-4 max-w-[330px] text-[14.5px] leading-[1.55] text-[#9A9AA6]">
              Fred keeps the context from every meeting, so you never have to repeat yourself.
            </p>
          </div>

          {/* One Integrated Dark Charcoal Rounded Showcase Container */}
          <div className="mt-12 rounded-[24px] border border-white/[0.06] bg-[#0D0D10] p-6 sm:p-10 lg:px-14 lg:py-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[340px_1fr] lg:gap-14">
              {/* Left: 4 Unboxed Vertical Text Feature Items */}
              <div
                role="tablist"
                aria-label="Fred capabilities"
                className="flex flex-col space-y-8"
              >
                {REMEMBER_TABS.map((tab) => {
                  const active = tab.id === activeRemember;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveRemember(tab.id)}
                      onMouseEnter={() => setActiveRemember(tab.id)}
                      onFocus={() => setActiveRemember(tab.id)}
                      className="group w-full text-left transition-opacity duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#7045EA]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0D0D10]"
                    >
                      <h3
                        className={`text-[14.5px] font-medium tracking-[-0.01em] transition-colors ${
                          active ? "text-white" : "text-white/75 group-hover:text-white"
                        }`}
                      >
                        {tab.title}
                      </h3>
                      <p
                        className={`mt-2 text-[13.5px] leading-[1.55] transition-colors ${
                          active ? "text-[#A8A8B6]" : "text-[#767682] group-hover:text-[#9A9AA8]"
                        }`}
                      >
                        {tab.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Large Blue-to-Purple Product Showcase with Top-Right Icons & Central Card */}
              <div
                onMouseMove={handleStagePointer}
                onMouseLeave={() => setCardTilt({ rx: 0, ry: 0 })}
                data-testid="fred-remembers-stage"
                className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-[20px] px-5 py-16 sm:min-h-[460px] sm:px-10 lg:min-h-[490px]"
                style={{
                  background:
                    "linear-gradient(180deg, #1E39A0 0%, #2B3B9D 26%, #34216B 62%, #1D0B31 86%, #140522 100%)",
                }}
              >
                {/* Subtle Top-Right Decorative Provider Tiles */}
                <div
                  aria-hidden="true"
                  data-testid="fred-remembers-provider-icons"
                  className="absolute right-5 top-5 flex items-center gap-2"
                >
                  <span
                    title="Video Conferencing"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/15 bg-white/[0.12] backdrop-blur-md transition-transform duration-200 hover:scale-105"
                  >
                    <Video className="h-4 w-4 text-amber-300" />
                  </span>
                  <span
                    title="Zoom"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/15 bg-white/[0.12] backdrop-blur-md transition-transform duration-200 hover:scale-105"
                  >
                    <ZoomIcon className="h-4 w-4" />
                  </span>
                  <span
                    title="Teams"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/15 bg-white/[0.12] backdrop-blur-md transition-transform duration-200 hover:scale-105"
                  >
                    <Users className="h-4 w-4 text-indigo-200" />
                  </span>
                </div>

                {/* Central Translucent Dark Purple Meeting Summary Card */}
                <div
                  data-testid="fred-remembers-card"
                  className="w-full max-w-[430px] rounded-[16px] border border-white/[0.12] bg-[#1A133A]/72 p-6 text-left shadow-[0_20px_60px_rgba(0,0,0,0.38)] backdrop-blur-md transition-transform duration-200 ease-out sm:p-7"
                  style={{
                    transform: `perspective(900px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                  }}
                >
                  <p className="text-[15.5px] font-medium tracking-[-0.01em] text-white">
                    {selectedRemember.cardTitle}
                  </p>
                  <p className="mt-1 text-[12px] text-white/55">{selectedRemember.cardTime}</p>

                  <p className="mt-6 text-[12.5px] font-medium text-white/90">
                    {selectedRemember.sectionLabel}
                  </p>

                  <ul className="mt-3 space-y-3 text-[13px] leading-[1.55] text-white/70">
                    {selectedRemember.bullets.map((b) => (
                      <li key={b.lead} className="flex gap-2.5">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-white/75" />
                        <span>
                          <strong className="font-medium text-white/95">{b.lead}</strong> {b.rest}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Subtle 2-Line Skeleton / Progress Rows beneath bullets */}
                  <div
                    data-testid="fred-remembers-skeleton"
                    className="mt-3.5 flex items-start gap-2.5"
                    aria-hidden="true"
                  >
                    <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-white/40" />
                    <div className="flex-1 space-y-2 pt-0.5">
                      <div className="ff-auth-shimmer h-2.5 w-[88%] rounded-full bg-white/[0.16]" />
                      <div className="ff-auth-shimmer h-2.5 w-[42%] rounded-full bg-white/[0.13]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3B. FRED FINDS ANSWERS (Matched to Reference 1) */}
      <FredFindsAnswersSection />

      {/* 4. FRED WORKS WHILE YOU FOCUS. (Open 2-Column Layout Matching Reference 2) */}
      <section
        id="fred-works-while-you-focus"
        className="bg-[#050507] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-[1160px]">
          <div className="max-w-xl">
            <h2 className="text-[28px] font-medium leading-[1.18] tracking-[-0.025em] text-[#F3F3F5] sm:text-[34px] lg:text-[38px]">
              Fred Works While You Focus.
            </h2>
            <p className="mt-4 max-w-[520px] text-[14.5px] leading-[1.55] text-[#9A9AA6]">
              Automate morning digests, meeting prep, task extraction, and follow-up drafts across
              your workspace.
            </p>
            <div className="mt-6">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-b from-[#8A61FF] to-[#6B3DF0] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-[0_8px_24px_rgba(112,69,234,0.35)] transition-all hover:brightness-110"
              >
                <span>Get Started For Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Blue-Purple Automation Queue Frame */}
            <div className="lg:col-span-6">
              <div
                data-testid="fred-automation-queue"
                className="rounded-[22px] border border-white/15 p-6 shadow-2xl sm:p-7"
                style={{
                  background:
                    "linear-gradient(180deg, #21379A 0%, #27226C 52%, #141028 100%)",
                }}
              >
                <div className="space-y-3 rounded-[16px] border border-white/10 bg-[#0E0E14]/92 p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                    <span className="text-[13px] font-semibold text-white">
                      Fred Automation Queue
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      Active
                    </span>
                  </div>
                  {[
                    {
                      icon: <Calendar className="h-4 w-4 text-sky-300" />,
                      title: "Daily Brief Ready",
                      sub: "3 meetings summarized · 8 open tasks",
                      delay: "0ms",
                    },
                    {
                      icon: <Mail className="h-4 w-4 text-rose-300" />,
                      title: "Follow-Up Email Drafted",
                      sub: "Kickoff Call — Fireflies.ai x Acme",
                      delay: "90ms",
                    },
                    {
                      icon: <CheckCircle2 className="h-4 w-4 text-emerald-300" />,
                      title: "Action Items Synced",
                      sub: "Assigned to Sarah, Marcus & Elena",
                      delay: "180ms",
                    },
                  ].map((row) => (
                    <div
                      key={row.title}
                      data-testid="automation-queue-row"
                      style={{ animationDelay: row.delay }}
                      className="ff-message-enter flex items-center gap-3.5 rounded-[12px] border border-white/[0.07] bg-white/[0.03] px-4 py-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.05]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-white/[0.06] bg-black/55">
                        {row.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-white">{row.title}</p>
                        <p className="mt-0.5 truncate text-[12px] text-white/55">{row.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: 4 Vertically Divided Feature Descriptions */}
            <div data-testid="fred-works-features" className="space-y-6 lg:col-span-6">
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
                  className="border-l-2 border-white/15 pl-5 transition-colors hover:border-[#7045EA]"
                >
                  <h3 className="text-[14.5px] font-semibold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#8E8E9A]">{item.body}</p>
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
