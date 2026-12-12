"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  Megaphone,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  LightSecurityGridSection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const MARKETING_ROLES = [
  {
    id: "content",
    label: "Content Marketers",
    features: [
      { title: "Focus on Strategy", body: "Capture brainstorming sessions and content planning discussions automatically." },
      { title: "Automate Content Creation", body: "Turn meetings into blog outlines, newsletters, and social media drafts." },
      { title: "Streamline Collaboration", body: "Share notes and action items instantly to keep your team aligned." },
    ],
    prompt: "Turn recent team meetings into LinkedIn posts highlighting collaboration wins.",
    output: "How teamwork sparked creativity — behind the scenes of our latest product launch campaign.",
  },
  {
    id: "brand",
    label: "Brand & Product Marketers",
    features: [
      { title: "Voice of the Customer", body: "Extract exact buyer phrasing from customer interviews and sales calls." },
      { title: "Launch Readiness", body: "Keep positioning docs, sales battle cards, and messaging aligned across teams." },
      { title: "Competitive Tracking", body: "Monitor how prospects talk about alternatives across recorded transcripts." },
    ],
    prompt: "Summarize top 3 customer value themes from this week's user interviews.",
    output: "1. Instant transcript search · 2. Zero-friction free plan · 3. Meeting-aware AskFred answers.",
  },
  {
    id: "leaders",
    label: "Marketing Leaders",
    features: [
      { title: "Campaign Visibility", body: "Review campaign sync decisions and launch milestones in one Daily Brief." },
      { title: "Cross-Team Alignment", body: "Bridge Sales, Product, and Marketing conversations in shared channels." },
      { title: "Faster Reviews", body: "Jump directly to timestamped creative feedback instead of re-watching recordings." },
    ],
    prompt: "List all open launch blockers across Marketing and Product syncs.",
    output: "2 open items: Finalize landing page copy by Wednesday; QA mobile navigation states.",
  },
];

const MARKETING_SKILLS = [
  { name: "Content Calendar Generator", desc: "Plan content based on meeting insights and campaign themes." },
  { name: "Campaign Review Summarizer", desc: "Assess performance and optimize future campaigns." },
  { name: "Competitor Mentions Tracker", desc: "Track competitor insights to adjust positioning." },
  { name: "Social Media Content Drafting", desc: "Generate social posts and newsletters from discussions." },
  { name: "Customer Voice Tracker", desc: "Capture recurring buyer phrasing and launch questions." },
];

export default function MarketingSolutionPage() {
  const [activeRole, setActiveRole] = useState(MARKETING_ROLES[0]!.id);
  const [analyticsIdx, setAnalyticsIdx] = useState(0);
  const [skillState, setSkillState] = useState<Record<string, boolean>>({
    "Content Calendar Generator": true,
    "Campaign Review Summarizer": true,
    "Competitor Mentions Tracker": true,
    "Social Media Content Drafting": true,
    "Customer Voice Tracker": true,
  });

  const currentRole =
    MARKETING_ROLES.find((r) => r.id === activeRole) ?? MARKETING_ROLES[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Deep Starry Navy-Purple + Marketing Sync Split + Impact Highlights) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#08041C] via-[#120A36] to-[#0B0622] px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Supercharge Your Marketing
                <br />
                Ideas With The #1 AI Assistant
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Automate meeting notes, capture voice of the customer, and accelerate content
                creation for your marketing team.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Get Started For Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={openRequestDemo}
                  className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Request Demo
                </button>
              </div>

              {/* Hero Side-by-Side Presenter + Lime-Tinted Marketing Sync Card */}
              <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-gradient-to-br from-[#2B254B] to-[#121024] p-5 text-left shadow-2xl sm:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#7045EA]/30 px-2.5 py-0.5 text-[10px] font-semibold text-[#E9D5FF]">
                      MARKETING SYNC
                    </span>
                    <Megaphone className="h-4 w-4 text-white/70" />
                  </div>
                  <div className="my-8 flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/25 text-lg font-bold text-emerald-100 ring-2 ring-white/20">
                      EL
                    </div>
                    <p className="mt-3 text-xs font-medium text-white/90">Elena · Brand Lead</p>
                  </div>
                  <span className="rounded bg-black/50 px-2 py-1 text-[10px] text-white/70">
                    Marketing Sync · Weekly
                  </span>
                </div>

                <div className="rounded-2xl border border-white/20 bg-[#D9F99D] p-4 text-left text-[#111827] shadow-2xl sm:col-span-7">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-sm font-semibold text-[#111827]">Marketing Sync</p>
                    <p className="mt-2 text-xs font-semibold text-[#7045EA]">Summary</p>
                    <p className="mt-1 text-[11px] text-[#4B5563]">
                      The team reviewed campaign performance, customer feedback themes, and upcoming
                      product launch deliverables.
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#111827]">Notes</p>
                    <ul className="mt-1 space-y-1 text-[11px] text-[#374151]">
                      <li>• Product walkthrough clips drove strong landing engagement</li>
                      <li>• Refresh announcement banner copy for seasonal campaigns</li>
                    </ul>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="DESIGNED FOR MARKETING TEAMS · LOCAL WORKSPACE DEMO"
                items={[
                  "Content Ideation via AskFred",
                  "Campaign Sync Summaries",
                  "Topic & Sentiment Analytics",
                  "Shared Team Channels",
                ]}
              />

              {/* Workflow Impact Highlights (Truthful workflow outcomes, no fabricated external stats) */}
              <div className="mx-auto mt-16 max-w-4xl border-t border-white/10 pt-12">
                <h2 className="text-xl font-semibold text-white sm:text-2xl">
                  The Fireflies Impact On Marketing Teams
                </h2>
                <p className="mt-2 text-xs text-white/60">
                  Core workflow capabilities available inside your local workspace
                </p>
                <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
                  {[
                    { metric: "Instant", label: "Campaign Brief Drafts" },
                    { metric: "FTS5", label: "Full-Text Transcript Search" },
                    { metric: "AI Skills", label: "Reusable Marketing Playbooks" },
                    { metric: "1-Click", label: "Action Item Capture" },
                  ].map((item) => (
                    <div key={item.label} className="text-center">
                      <p className="text-2xl font-bold text-[#C4B5FD] sm:text-3xl">{item.metric}</p>
                      <p className="mt-1 text-xs text-white/65">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. LEVEL UP EVERY PERSON IN YOUR MARKETING TEAM (LIGHT #FFFFFF) */}
          <section className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <span className="text-[#7045EA]">Level Up</span> Every Person In Your{" "}
                <span className="text-[#7045EA]">Marketing Team</span>
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4B5563]">
                Empower your team to create impactful content and execute campaigns faster with
                Fireflies&apos; AI capabilities.
              </p>

              <div className="mt-7 inline-flex flex-wrap justify-center gap-2 rounded-xl border border-black/10 bg-[#F9FAFB] p-1">
                {MARKETING_ROLES.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setActiveRole(role.id)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                      activeRole === role.id
                        ? "bg-[#5B35D5] text-white shadow-sm"
                        : "text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    {role.label}
                  </button>
                ))}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {currentRole.features.map((f) => (
                  <div key={f.title}>
                    <h3 className="text-sm font-semibold text-[#111827]">{f.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{f.body}</p>
                  </div>
                ))}
              </div>

              {/* Lavender AskFred Content Preview */}
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl bg-[#EDE9FE] p-6 text-left">
                <div className="rounded-xl bg-white p-5 shadow-md">
                  <p className="text-xs font-semibold text-[#7045EA]">AskFred</p>
                  <div className="mt-3 rounded-lg bg-[#F5F3FF] px-3.5 py-2.5 text-xs text-[#1F2937]">
                    {currentRole.prompt}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#374151]">
                    <span className="font-semibold text-[#111827]">Drafted idea: </span>
                    {currentRole.output}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. AI SUMMARIES FOR EVERY MARKETING MEETING (Deep Starry Purple) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#120A33] to-[#1D124B] px-4 py-20 sm:px-6 lg:px-8">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <span className="text-[#C4B5FD]">AI Summaries</span> For Every Marketing Meeting
              </h2>
              <p className="mt-2.5 text-sm text-white/75">
                From campaign planning to customer interviews, Fireflies generates detailed
                summaries for quick reference.
              </p>
              <div className="mt-5">
                <Link
                  href="/meetings"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Open Meetings Library
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    t: "Instant Summaries",
                    d: "Capture key moments, action items, and next steps for each marketing meeting.",
                  },
                  {
                    t: "Customizable Formats",
                    d: "Tailor summaries to fit your marketing team's campaign briefs.",
                  },
                  {
                    t: "Actionable Insights",
                    d: "Highlight follow-ups, campaign ideas, and strategic decisions for quick execution.",
                  },
                ].map((c) => (
                  <div key={c.t} className="rounded-xl border border-white/10 bg-black/25 p-5">
                    <h3 className="text-sm font-semibold text-white">{c.t}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/65">{c.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. AI SKILLS CUSTOMIZED FOR MARKETING TEAMS (LIGHT #FFFFFF) */}
          <section className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <span className="text-[#7045EA]">AI Skills</span> Customized For{" "}
                <span className="text-[#7045EA]">Marketing</span> Teams
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4B5563]">
                Custom-built AI Skills designed to streamline, automate, and optimize your marketing
                workflows.
              </p>
              <div className="mt-5">
                <Link
                  href="/ai-skills"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                >
                  Explore AI Skills
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-5">
                {MARKETING_SKILLS.map((skill) => {
                  const active = Boolean(skillState[skill.name]);
                  return (
                    <div
                      key={skill.name}
                      className="rounded-xl border border-black/10 bg-[#FAFAFC] p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#7045EA]">
                          <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={active}
                          aria-label={`Toggle ${skill.name}`}
                          onClick={() =>
                            setSkillState((prev) => ({ ...prev, [skill.name]: !prev[skill.name] }))
                          }
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            active ? "bg-[#7045EA]" : "bg-black/20"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              active ? "translate-x-4" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                      <h3 className="mt-3 text-xs font-semibold text-[#111827]">{skill.name}</h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">{skill.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. ANALYTICS FOR EVERY MARKETING CONVERSATION (LIGHT #F7F8FA, #analytics) */}
          <section id="analytics" className="bg-[#F7F8FA] px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Analytics For Every
                  <br />
                  <span className="text-[#7045EA]">Marketing Conversation</span>
                </h2>
                <p className="mt-2.5 text-sm text-[#4B5563]">
                  Gain actionable insights with speaker talk-time and topic tracking across your
                  marketing meetings.
                </p>
                <div className="mt-5">
                  <Link
                    href="/analytics"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                  >
                    Open Analytics
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-6 divide-y divide-black/10 border-t border-black/10">
                  {[
                    {
                      t: "Sentiment Analysis",
                      d: "Heuristic demo sentiment overview to spot positive and cautious customer themes.",
                    },
                    {
                      t: "Speaker Talk-Time Analysis",
                      d: "Computed directly from valid timestamped transcript segments.",
                    },
                    {
                      t: "AI-Powered Topic Trackers",
                      d: "Track campaign names, messaging themes, and launch blockers automatically.",
                    },
                  ].map((item, idx) => (
                    <div key={item.t}>
                      <button
                        type="button"
                        onClick={() => setAnalyticsIdx(idx)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-semibold text-[#111827]"
                      >
                        <span>{item.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#6B7280] transition-transform ${
                            analyticsIdx === idx ? "rotate-180 text-[#7045EA]" : ""
                          }`}
                        />
                      </button>
                      {analyticsIdx === idx && (
                        <p className="pb-3.5 text-xs text-[#6B7280]">{item.d}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                      <BarChart3 className="h-4 w-4 text-[#7045EA]" />
                      Speaker Talk-Time &amp; Topics
                    </span>
                    <span className="text-[11px] text-[#6B7280]">Timestamped Segments</span>
                  </div>
                  <div className="mt-5 space-y-3 text-xs">
                    {[
                      { name: "Elena (Brand)", pct: 46, color: "bg-[#7045EA]" },
                      { name: "Marcus (Growth)", pct: 34, color: "bg-emerald-500" },
                      { name: "Priya (Content)", pct: 20, color: "bg-amber-500" },
                    ].map((s) => (
                      <div key={s.name}>
                        <div className="flex justify-between text-[#374151]">
                          <span>{s.name}</span>
                          <span className="font-semibold">{s.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full rounded-full bg-black/5">
                          <div className={`h-2 rounded-full ${s.color}`} style={{ width: `${s.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. SEARCH & RETRIEVE KEY INSIGHTS (3 Pastel Cards, LIGHT #FFFFFF) */}
          <section className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Search &amp; Retrieve <span className="text-[#7045EA]">Key Insights</span> From
                Marketing Conversations
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4B5563]">
                Never lose track of important marketing discussions with Fireflies&apos; AI-powered
                search.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                <div className="rounded-2xl border border-emerald-200/70 bg-[#ECFDF5] p-6">
                  <Search className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-base font-semibold text-[#111827]">Meeting Search</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                    Locate specific discussions on campaign strategies, customer feedback, or launch
                    updates.
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200/70 bg-[#FFFBEB] p-6">
                  <SlidersHorizontal className="h-5 w-5 text-amber-700" />
                  <h3 className="mt-3 text-base font-semibold text-[#111827]">AI Filters</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                    Find action items, deadlines, and campaign details down to the specific sentence
                    and timestamp.
                  </p>
                </div>
                <div className="rounded-2xl border border-violet-200/70 bg-[#F5F3FF] p-6">
                  <Sparkles className="h-5 w-5 text-[#7045EA]" />
                  <h3 className="mt-3 text-base font-semibold text-[#111827]">AskFred</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                    Ask conversational questions across all stored meetings and get grounded
                    summaries.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 7. CONNECT WITH YOUR FAVORITE WORK TOOLS (DARK #000000) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Connect With Your Favorite <span className="text-[#A78BFA]">Work Tools</span>
              </h2>
              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { t: "CRM", d: "Auto-fill your CRM workflows with notes and call logs." },
                  { t: "Project Management", d: "Create tasks automatically after every meeting." },
                  { t: "Collaboration Tools", d: "Send meeting notes and transcripts to Slack and Notion." },
                  { t: "Fireflies API", d: "Fetch and ingest transcripts, summaries, and meeting data." },
                ].map((c) => (
                  <div key={c.t} className="rounded-xl border border-white/10 bg-[#0D0D11] p-5">
                    <h3 className="text-sm font-semibold text-white">{c.t}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{c.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. LIGHT 6-PILLAR ENTERPRISE SECURITY */}
          <LightSecurityGridSection />

          {/* 9. DEEP STARRY PURPLE BOTTOM CTA */}
          <MarketingBottomCta
            title="Unlock The Knowledge Buried Inside Your Conversations"
            primaryLabel="Try Fireflies For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="deep-starry-purple"
          />
        </>
      )}
    </MarketingShell>
  );
}
