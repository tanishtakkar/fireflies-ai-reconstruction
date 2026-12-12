"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Headphones,
  MessageSquare,
  Plug,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  LightSecurityGridSection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const SALES_ROLES = [
  {
    id: "rep",
    label: "Sales Rep",
    features: [
      { title: "Walk Into Every Call Prepared", body: "Use Meeting Prep to check past context and AskFred to answer any questions you have." },
      { title: "Autofill Your CRM and Scorecards", body: "Record updates from every call, plus get a structured BANT, MEDDIC, or SPICED scorecard." },
      { title: "Follow-Up Email Draft", body: "As soon as you finish the call, a follow-up email draft is waiting for you to review." },
    ],
    cardHeader: "Acme <> Robert · 8:00 AM",
    bullets: [
      "Prospect is evaluating solutions to reduce manual CRM follow-ups.",
      "Security review completed with no major blockers.",
      "Budget approval expected this quarter.",
    ],
  },
  {
    id: "managers",
    label: "Sales Managers",
    features: [
      { title: "Coach With Real Call Evidence", body: "Review talk-time ratios, objection handling, and timestamped moments across rep calls." },
      { title: "Spot Deal Risks Early", body: "Flag stalled next steps and missing stakeholders automatically after discovery calls." },
      { title: "Standardize Playbooks", body: "Apply shared AI Skills across every team channel so scorecards stay consistent." },
    ],
    cardHeader: "Pipeline Review · Mid-Market Team",
    bullets: [
      "3 deals awaiting procurement sign-off before month-end.",
      "Average discovery call talk-to-listen ratio improved to 42/58.",
      "Action item: Share updated competitor battle card with reps.",
    ],
  },
  {
    id: "leaders",
    label: "Sales Leaders",
    features: [
      { title: "Forecast With Confidence", body: "Roll up verified buyer commitments and timelines across every enterprise opportunity." },
      { title: "Voice of the Buyer", body: "Search across all calls for pricing feedback, feature requests, and competitor mentions." },
      { title: "Unified Revenue Stack", body: "Connect CRM, Slack, and AskFred so leadership sees the full picture instantly." },
    ],
    cardHeader: "Executive Revenue Brief · Q3 Forecast",
    bullets: [
      "Top recurring expansion driver: automated CRM & Slack recaps.",
      "Enterprise seat rollout requests up across 4 active pilots.",
      "Next step: Review Q4 capacity plan with RevOps.",
    ],
  },
];

const SALES_SKILLS = [
  { name: "Sales Coaching", desc: "Evaluate call performance based on specific coaching criteria." },
  { name: "Competitor Insights", desc: "Track and analyze competitor mentions across your calls." },
  { name: "Sales Call", desc: "Organize your summary with structured discovery takeaways." },
  { name: "Sales Qualification", desc: "Qualify every deal with BANT, MEDDIC, and SPICED." },
  { name: "Customer Insights", desc: "Collect recurring needs and pain points from buyers." },
];

export default function SalesSolutionPage() {
  const [activeRole, setActiveRole] = useState(SALES_ROLES[0]!.id);
  const [askIdx, setAskIdx] = useState(0);
  const [enabledSkills, setEnabledSkills] = useState<Record<string, boolean>>({
    "Sales Coaching": true,
    "Competitor Insights": true,
    "Sales Call": true,
    "Sales Qualification": true,
    "Customer Insights": true,
  });

  const currentRole = SALES_ROLES.find((r) => r.id === activeRole) ?? SALES_ROLES[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Starry Twilight Sunset Horizon + Video Call & Sales Notes Split) */}
          <section
            className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32"
            style={{
              background:
                "linear-gradient(180deg, #0D1442 0%, #1C276B 34%, #6D3B68 62%, #1E1338 82%, #110A29 100%)",
            }}
          >
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Spend Your Day Closing
                <br />
                Deals
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Fireflies for Sales preps you before meetings, updates your CRM, drafts follow-ups
                and flags deal risk, so you can focus on selling.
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
                  className="rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Request Demo
                </button>
              </div>

              {/* Hero Side-by-Side Video Call + Sales Notes Preview */}
              <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="flex flex-col justify-between rounded-2xl border border-white/20 bg-gradient-to-br from-[#2B3556] to-[#121629] p-5 text-left shadow-2xl sm:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      LIVE CALL DEMO
                    </span>
                    <Headphones className="h-4 w-4 text-white/70" />
                  </div>
                  <div className="my-8 flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7045EA]/35 text-lg font-bold text-white ring-2 ring-white/20">
                      CR
                    </div>
                    <p className="mt-3 text-xs font-medium text-white/90">Craig · VP Operations</p>
                  </div>
                  <span className="rounded bg-black/50 px-2 py-1 text-[10px] text-white/70">
                    Acme &lt;&gt; Craig
                  </span>
                </div>

                <div className="rounded-2xl border border-white/20 bg-[#E9E4FF] p-4 text-left text-[#111827] shadow-2xl sm:col-span-7">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-sm font-semibold text-[#111827]">Acme &lt;&gt; Fireflies</p>
                    <p className="text-[11px] text-[#6B7280]">Krish, +3 · Mar 15, 11:30 AM</p>
                    <p className="mt-3 text-xs font-semibold text-[#7045EA]">
                      Deal Status &amp; Timeline
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-[#374151]">
                      <li>• Target go-live planned for Q3</li>
                      <li>• Procurement review expected next Thursday</li>
                      <li>• Expansion opportunity identified across teams</li>
                    </ul>
                    <p className="mt-3 text-xs font-semibold text-[#7045EA]">Pain Points</p>
                    <p className="mt-1 text-[11px] text-[#374151]">
                      • Manual meeting follow-ups and CRM updates causing delays.
                    </p>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="BUILT FOR REVENUE TEAMS · LOCAL WORKSPACE DEMO"
                items={["BANT & MEDDIC Skills", "CRM Workflow Sync", "Meeting Prep", "AskFred AI"]}
              />
            </div>
          </section>

          {/* 2. FOR SALES TEAMS THAT MOVE FAST (Deep Starry Purple) */}
          <section className="relative overflow-hidden bg-[#140C33] px-4 py-16 sm:px-6 lg:px-8">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                For Sales Teams That Move Fast
              </h2>
              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    icon: <Zap className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Instant Notes",
                    body: "Your structured summary and action items arrive right after your call.",
                  },
                  {
                    icon: <CheckCircle2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Transparent Pricing",
                    body: "Start on the Free Plan right inside this workspace without a credit card.",
                  },
                  {
                    icon: <Plug className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Built For Your Stack",
                    body: "Designed around CRM, Slack, Email, and calendar workflows your team uses.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-xl border border-white/10 bg-black/25 p-5">
                    {c.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{c.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/65">{c.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. BUILT FOR EVERY ROLE ON YOUR TEAM (LIGHT #FFFFFF SECTION, #roles) */}
          <section id="roles" className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <span className="text-[#7045EA]">Built For Every Role</span> On Your Team
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4B5563]">
                With Fireflies, reps close faster, managers coach smarter, and leaders forecast with
                confidence.
              </p>

              {/* Role Tabs */}
              <div className="mt-7 inline-flex flex-wrap justify-center gap-2 rounded-xl border border-black/10 bg-[#F9FAFB] p-1">
                {SALES_ROLES.map((role) => (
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

              {/* Lavender-framed Meeting Prep Card */}
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl bg-[#EDE9FE] p-6 text-left">
                <div className="rounded-xl bg-white p-5 shadow-md">
                  <p className="text-xs font-semibold text-[#111827]">{currentRole.cardHeader}</p>
                  <p className="mt-3 text-[11px] font-semibold text-[#7045EA]">
                    What happened so far
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#374151]">
                    {currentRole.bullets.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 4. AI SUMMARIES FOR EVERY SALES CALL (Deep Starry Purple) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#10092B] to-[#1A1044] px-4 py-20 sm:px-6 lg:px-8">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <span className="text-[#C4B5FD]">AI Summaries</span> For Every Sales Call
              </h2>
              <p className="mt-2.5 text-sm text-white/70">
                Get a summary for every call using the framework of your choice.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    t: "Instant Summaries",
                    d: "Capture key moments, decisions, and next steps immediately after each sales call.",
                  },
                  {
                    t: "Custom Sections",
                    d: "Add your own sections like objections, pricing, and competitor mentions.",
                  },
                  {
                    t: "Sales Templates",
                    d: "Choose from BANT, MEDDIC, SPICED, Discovery, Demo, Renewal, and more.",
                  },
                ].map((c) => (
                  <div key={c.t} className="rounded-xl border border-white/10 bg-black/25 p-5">
                    <h3 className="text-sm font-semibold text-white">{c.t}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/65">{c.d}</p>
                  </div>
                ))}
              </div>

              {/* Crisp White Meeting Summary Preview */}
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl bg-white p-6 text-left text-[#111827] shadow-2xl">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <span className="text-xs font-medium text-[#6B7280]">
                    # Sales / Kickoff Call — Fireflies.ai x Acme
                  </span>
                  <span className="rounded-md bg-[#7045EA] px-2.5 py-1 text-[10px] font-semibold text-white">
                    Share
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold">Kickoff Call — Fireflies.ai x Acme</h3>
                <p className="text-xs text-[#6B7280]">Sarah Watts, +3 · Mar 15 · 11:30 AM</p>
                <div className="mt-4 space-y-3 text-xs text-[#374151]">
                  <div>
                    <p className="font-semibold text-[#111827]">
                      Use Case &amp; Requirements <span className="text-[#7045EA]">(00:00 – 10:12)</span>
                    </p>
                    <ul className="mt-1 list-disc pl-4">
                      <li>Acme wants their sales team more present during calls</li>
                      <li>Automate data entry in HubSpot CRM and Slack #deals</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-[#111827]">
                      Metrics &amp; Goals <span className="text-[#7045EA]">(10:15 – 20:43)</span>
                    </p>
                    <ul className="mt-1 list-disc pl-4">
                      <li>Evaluating rollout across 45 sales &amp; customer success seats</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. SALES SKILLS THAT RUN ON EVERY CALL (LIGHT #FFFFFF SECTION) */}
          <section className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <span className="text-[#7045EA]">Sales Skills</span> That Run On Every Call
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#4B5563]">
                No more hunting through calls for customer insights or filling scorecards from
                memory.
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
                {SALES_SKILLS.map((skill) => {
                  const active = Boolean(enabledSkills[skill.name]);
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
                            setEnabledSkills((prev) => ({ ...prev, [skill.name]: !prev[skill.name] }))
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

          {/* 6. VOICE AGENTS + REAL-TIME ANSWERS (Dark Matte Sections) */}
          <section className="bg-black px-4 py-20 text-center sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl space-y-16">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  <span className="text-[#A78BFA]">Voice Agents</span> Run Your Discovery Calls
                </h2>
                <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                  Voice Agents qualify leads, capture BANT, and route the right conversations to
                  your reps.
                </p>
                <div className="mt-5">
                  <Link
                    href="/voice-agents"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                  >
                    Set Up Voice Agent
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="border-t border-white/10 pt-16">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Real-Time Answers, So You Sell With Confidence
                </h2>
                <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                  Sales Assist surfaces battle cards, competitor comparisons, and knowledge-base
                  answers right when you need them.
                </p>
                <div className="mt-5">
                  <Link
                    href="/meeting-prep"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                  >
                    Open Live Assist
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 7. ASK ANYTHING, ABOUT ANY CALL (LIGHT #F8F9FB SECTION) */}
          <section className="bg-[#F8F9FB] px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  <span className="text-[#7045EA]">Ask Anything,</span>
                  <br />
                  About Any Call
                </h2>
                <p className="mt-2.5 text-sm text-[#4B5563]">
                  Find any moment, spot any pattern, ask any question across every sales call.
                </p>
                <div className="mt-6 divide-y divide-black/10 border-t border-black/10">
                  {[
                    {
                      t: "AskFred",
                      d: 'Ask anything in plain English like "what pricing did we discuss last time?"',
                    },
                    {
                      t: "Meeting Search",
                      d: "Instant SQLite FTS5 search across titles, speakers, and transcript lines.",
                    },
                    {
                      t: "AI Filters",
                      d: "Filter meetings by date range, channel, action items, or sentiment.",
                    },
                  ].map((item, idx) => (
                    <div key={item.t}>
                      <button
                        type="button"
                        onClick={() => setAskIdx(idx)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-semibold text-[#111827]"
                      >
                        <span>{item.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#6B7280] transition-transform ${
                            askIdx === idx ? "rotate-180 text-[#7045EA]" : ""
                          }`}
                        />
                      </button>
                      {askIdx === idx && <p className="pb-3.5 text-xs text-[#6B7280]">{item.d}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-md">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#7045EA]">
                    <Search className="h-4 w-4" />
                    AskFred · Live Sales Query Preview
                  </div>
                  <div className="mt-4 rounded-xl bg-[#F5F3FF] p-3.5 text-xs font-medium text-[#374151]">
                    &quot;What objections came up on the Acme kickoff call?&quot;
                  </div>
                  <div className="mt-3 rounded-xl border border-black/5 bg-[#FAFAFC] p-4 text-xs leading-relaxed text-[#4B5563]">
                    <p className="font-semibold text-[#111827]">AskFred Summary:</p>
                    <p className="mt-1">
                      Two items were flagged: (1) IT security questionnaire turnaround before Q3
                      rollout, and (2) automating HubSpot CRM note sync for 45 reps.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 8. LIGHT 6-PILLAR ENTERPRISE SECURITY */}
          <LightSecurityGridSection />

          {/* 9. FIREFLIES FOR SALES PRICING (Dark #000000, #pricing) */}
          <section id="pricing" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Fireflies For Sales Pricing
              </h2>
              <p className="mt-2 text-xs text-white/55">
                Reference plan tiers — this local demonstration workspace runs completely free with
                no payment required.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { name: "Free — $0", desc: "Get started with meetings, transcripts, summaries, and AskFred." },
                  { name: "Pro — $10 / seat / mo", desc: "For individual reps. Transcripts, summaries, AskFred and AI Skills." },
                  { name: "Business — $19 / seat / mo", desc: "Deal intelligence, CRM workflows, and team channels." },
                  { name: "Enterprise — $39 / seat / mo", desc: "Dedicated governance, custom retention, and team controls." },
                ].map((tier) => (
                  <div
                    key={tier.name}
                    className="rounded-xl border border-white/10 bg-[#0D0D11] p-5"
                  >
                    <h3 className="text-sm font-semibold text-white">{tier.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/60">{tier.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 10. ILLUSTRATIVE TESTIMONIALS STRIP (LIGHT #FFFFFF) */}
          <section className="bg-white px-4 py-16 text-[#111827] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Built For High-Velocity Sales Teams
              </h2>
              <p className="mt-2 text-xs text-[#6B7280]">
                Illustrative workflow highlights (local demonstration reference — not external
                customer endorsements)
              </p>
              <div className="mt-8 grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                {[
                  {
                    role: "Account Executive · Demo Scenario",
                    quote:
                      "Automatic BANT summaries and follow-up drafts save 20 minutes after every discovery call.",
                  },
                  {
                    role: "Sales Manager · Demo Scenario",
                    quote:
                      "Searching across every rep call with AskFred makes pipeline reviews faster and grounded in transcripts.",
                  },
                  {
                    role: "RevOps Lead · Demo Scenario",
                    quote:
                      "Clean structured summaries and action items keep CRM updates consistent without manual copy-paste.",
                  },
                ].map((q) => (
                  <div
                    key={q.role}
                    className="rounded-xl border border-black/10 bg-[#FAFAFC] p-5"
                  >
                    <MessageSquare className="h-4 w-4 text-[#7045EA]" />
                    <p className="mt-3 text-xs leading-relaxed text-[#374151]">&quot;{q.quote}&quot;</p>
                    <p className="mt-3 text-[11px] font-semibold text-[#6B7280]">{q.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 11. DEEP STARRY PURPLE BOTTOM CTA */}
          <MarketingBottomCta
            title="Close More Deals With Fireflies Sales Suite"
            subtitle="Launch the free local workspace to explore sales summaries, AI skills, and AskFred."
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
