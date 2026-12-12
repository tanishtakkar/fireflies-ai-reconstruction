"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  ChevronDown,
  Mail,
  Plug,
  Rss,
  Sparkles,
  Users,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const TEAM_TABS = [
  {
    id: "sales",
    title: "Sales",
    desc: "Prep every call, track every deal, and follow up without missing anything.",
    meeting: "Janice <> Acme · In 1 Hour",
    progress: "Acme is moving forward with strong engagement and clear expansion interest.",
    risk: "Onboarding timeline questions raised during last call.",
    decision: "Align on seat pricing structure before next review.",
  },
  {
    id: "recruiting",
    title: "Recruiting",
    desc: "Run structured interviews, evaluate candidates, and stay on top of every pipeline.",
    meeting: "Frontend Staff Panel · 2:00 PM",
    progress: "Strong systems design depth and production TypeScript experience.",
    risk: "Candidate interviewing with two competing teams this week.",
    decision: "Fast-track final architecture review by Thursday.",
  },
  {
    id: "founders",
    title: "Founders and Executives",
    desc: "One digest across your leadership meetings. Less catching up. More deciding.",
    meeting: "Weekly Exec Sync · 9:00 AM",
    progress: "Q4 revenue forecast updated; product roadmap milestones on schedule.",
    risk: "Enterprise security questionnaire turnaround needs owner.",
    decision: "Approve Q1 hiring plan across core engineering.",
  },
  {
    id: "marketing",
    title: "Marketing",
    desc: "Capture insights from conversations and turn them into reports, briefs, and actions.",
    meeting: "Launch Messaging Sync · 11:30 AM",
    progress: "Customer quotes synthesized into landing page value pillars.",
    risk: "Asset delivery window tight ahead of Tuesday campaign.",
    decision: "Publish product walkthrough clips alongside release notes.",
  },
];

export default function PersonalAssistantProductPage() {
  const [digestIdx, setDigestIdx] = useState(0);
  const [prepIdx, setPrepIdx] = useState(0);
  const [taskIdx, setTaskIdx] = useState(0);
  const [activeTeam, setActiveTeam] = useState(TEAM_TABS[0]!.id);

  const selectedTeam = TEAM_TABS.find((t) => t.id === activeTeam) ?? TEAM_TABS[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Deep Starry Purple + Morning Workspace Preview) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#09041C] via-[#140B38] to-[#0B0524] px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Personal Assistant
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Your AI work companion. Start every day already organized, prioritized, and ready
                for what matters.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/daily-brief"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Try Personal Assistant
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

              {/* Hero Workspace Preview Window */}
              <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#5B4CE6] via-[#7A5AF8] to-[#D99B78] p-5 shadow-2xl sm:p-7">
                <div className="rounded-xl bg-white p-5 text-left text-[#111827] shadow-xl sm:p-6">
                  <div className="flex items-center justify-between border-b border-black/5 pb-3">
                    <span className="text-xs font-semibold text-[#7045EA]">Home · Personal Assistant</span>
                    <span className="rounded-md bg-[#7045EA] px-2.5 py-1 text-[10px] font-semibold text-white">
                      Capture
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#111827]">
                    Good Morning, Janice
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-black/5 bg-[#F8F9FC] p-3.5">
                      <Rss className="h-4 w-4 text-[#7045EA]" />
                      <p className="mt-2 text-xs font-semibold">Daily Digest</p>
                      <p className="text-[11px] text-[#6B7280]">6 meetings · 3 sources</p>
                    </div>
                    <div className="rounded-xl border border-black/5 bg-[#F8F9FC] p-3.5">
                      <Calendar className="h-4 w-4 text-rose-500" />
                      <p className="mt-2 text-xs font-semibold">Meeting Prep</p>
                      <p className="text-[11px] text-[#6B7280]">Next: Product Sync in 2 hrs</p>
                    </div>
                    <div className="rounded-xl border border-black/5 bg-[#F8F9FC] p-3.5">
                      <CheckSquare className="h-4 w-4 text-emerald-600" />
                      <p className="mt-2 text-xs font-semibold">Tasks</p>
                      <p className="text-[11px] text-[#6B7280]">8 Open Tasks · 3 Meetings</p>
                    </div>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="CONNECTED TO YOUR WORKSPACE · LOCAL FULL-STACK DEMO"
                items={["Daily Brief", "Meeting Prep", "Task Manager", "AskFred AI"]}
              />
            </div>
          </section>

          {/* 2. DAILY DIGEST (Left Accordion + Right Purple-Framed Card) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Daily Digest
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  See what needs your attention each morning across meetings, Slack, and emails.
                </p>
                <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {[
                    {
                      t: "Prioritized Work",
                      d: "See what needs attention across meetings, email, and Slack.",
                    },
                    {
                      t: "Blocked Issues",
                      d: "Surface stalled approvals and dependencies before standup.",
                    },
                    {
                      t: "Trending Topics",
                      d: "Track recurring themes across customer and internal calls.",
                    },
                  ].map((item, i) => (
                    <div key={item.t}>
                      <button
                        type="button"
                        onClick={() => setDigestIdx(i)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white"
                      >
                        <span>{item.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-white/50 transition-transform ${
                            digestIdx === i ? "rotate-180 text-[#A78BFA]" : ""
                          }`}
                        />
                      </button>
                      {digestIdx === i && (
                        <p className="pb-3.5 text-xs text-white/60">{item.d}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#A78BFA] p-6 shadow-2xl">
                  <div className="rounded-xl bg-white p-5 text-[#111827] shadow-lg">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white">
                      <Rss className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-base font-semibold">Your daily digest is ready</h3>
                    <p className="text-xs text-[#6B7280]">12 Sources</p>
                    <p className="mt-3 rounded-lg bg-[#F5F3FF] px-3 py-2.5 text-xs font-medium text-[#374151]">
                      • Complete desktop landing page and onboarding design by end of this week
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-3 text-[11px] font-medium text-white/90">
                    <span>Action Items</span>·<span>FYIs</span>·<span>Blockers</span>·
                    <span>Open Questions</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. MEETING PREP (Left Card + Right Accordion) */}
          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#7C3AED] to-[#A78BFA] p-6 shadow-2xl">
                  <div className="rounded-xl bg-white p-5 text-[#111827] shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">Janice &lt;&gt; John</p>
                        <p className="text-[11px] text-[#6B7280]">11:45 AM</p>
                      </div>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
                        IN 1 HOUR
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#4B5563]">
                      <span className="font-semibold text-[#7045EA]">In the last meeting:</span>{" "}
                      Discussion focused on analyzing user engagement trends and Q3 rollout scope.
                    </p>
                    <div className="mt-4 space-y-2 border-t border-black/5 pt-3 text-xs">
                      <p>
                        <span className="font-semibold">Rohan Singh</span> · Marketing Head @ Acme
                      </p>
                      <p>
                        <span className="font-semibold">Kevin H</span> · CEO @ Acme
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Meeting Prep
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  Show up prepared to every conversation. Get instant context on people and past
                  discussions.
                </p>
                <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {[
                    {
                      t: "Contact and Company Context",
                      d: "Know who you're meeting and what they've been working on.",
                    },
                    {
                      t: "Past Conversations",
                      d: "Review key decisions and open follow-ups from previous syncs.",
                    },
                    {
                      t: "Suggested Focus Areas",
                      d: "Walk in with an agenda tailored to open blockers and goals.",
                    },
                  ].map((item, i) => (
                    <div key={item.t}>
                      <button
                        type="button"
                        onClick={() => setPrepIdx(i)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white"
                      >
                        <span>{item.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-white/50 transition-transform ${
                            prepIdx === i ? "rotate-180 text-[#A78BFA]" : ""
                          }`}
                        />
                      </button>
                      {prepIdx === i && <p className="pb-3.5 text-xs text-white/60">{item.d}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. TASK MANAGER (Left Accordion + Right Card) */}
          <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Task Manager
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  Capture tasks from conversations and keep work moving without manual follow-ups.
                </p>
                <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {[
                    {
                      t: "Auto-Captured Tasks",
                      d: "See what needs attention across meetings, email, and Slack.",
                    },
                    {
                      t: "Smart Assignment",
                      d: "Tasks link directly back to their source meeting and speaker.",
                    },
                    {
                      t: "Centralized View",
                      d: "Filter, complete, and edit every action item inside /tasks.",
                    },
                  ].map((item, i) => (
                    <div key={item.t}>
                      <button
                        type="button"
                        onClick={() => setTaskIdx(i)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white"
                      >
                        <span>{item.t}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-white/50 transition-transform ${
                            taskIdx === i ? "rotate-180 text-[#A78BFA]" : ""
                          }`}
                        />
                      </button>
                      {taskIdx === i && <p className="pb-3.5 text-xs text-white/60">{item.d}</p>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#A78BFA] p-6 shadow-2xl">
                  <div className="rounded-xl bg-white p-5 text-[#111827] shadow-lg">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-lime-500 text-white">
                      <CheckSquare className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-base font-semibold">12 tasks for you</h3>
                    <p className="text-xs text-[#6B7280]">15 sources</p>
                    <div className="mt-4 space-y-2.5 text-xs">
                      {[
                        { task: "Complete onboarding design by end of this week", owner: "Janice" },
                        { task: "Share updated CRM sync specification", owner: "Sam" },
                        { task: "Confirm Q4 forecast with finance lead", owner: "Rohan" },
                      ].map((row) => (
                        <div
                          key={row.task}
                          className="flex items-center justify-between rounded-lg bg-[#F8F9FC] px-3 py-2"
                        >
                          <span className="text-[#374151]">{row.task}</span>
                          <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                            {row.owner}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. GO BEYOND MEETINGS + AUTOMATE THE BUSYWORK */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Go Beyond Meetings
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                Connect Email, Slack, and your CRM so Fireflies handles the follow-up work that
                usually slips through.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    icon: <Mail className="h-4 w-4 text-rose-400" />,
                    title: "Email",
                    body: "Summarize threads, draft follow-ups, and surface tasks right from your inbox.",
                  },
                  {
                    icon: <Users className="h-4 w-4 text-emerald-400" />,
                    title: "Slack",
                    body: "Get your Daily Digest and meeting recaps delivered where your team works.",
                  },
                  {
                    icon: <Plug className="h-4 w-4 text-sky-400" />,
                    title: "Connect CRM",
                    body: "Auto-fill fields, capture next steps, and flag deal risks after every call.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-xl border border-white/10 bg-[#0D0D11] p-5">
                    {c.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{c.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{c.body}</p>
                  </div>
                ))}
              </div>

              {/* Automate The Busywork 2-Card Showcase */}
              <h2 className="mt-20 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Automate The Busywork
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                Capture what matters in meetings, send it to the right tools, and let AI handle
                follow-ups, updates, and next steps.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#101014] p-6">
                  <h3 className="text-base font-semibold text-white">Workflow Integrations</h3>
                  <p className="mt-1.5 text-xs text-white/60">
                    Send your meeting insights to your CRM, ATS, or Project Management System.
                  </p>
                  <div className="mt-6 grid grid-cols-4 gap-2.5">
                    {["Zoom", "Meet", "Slack", "HubSpot", "Linear", "Notion", "Gmail", "Teams"].map(
                      (tool) => (
                        <div
                          key={tool}
                          className="flex h-11 items-center justify-center rounded-lg border border-white/10 bg-black/60 text-[11px] font-medium text-white/75"
                        >
                          {tool}
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#16204E] via-[#1B1A4A] to-[#0E0E18] p-6">
                  <h3 className="text-base font-semibold text-white">AI Skills</h3>
                  <p className="mt-1.5 text-xs text-white/70">
                    Daily Digest, Meeting Prep, and Task Manager come enabled by default. Add custom
                    skills across your workflow.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {[
                      "BANT Extractor",
                      "Risk Signals",
                      "Follow-up Email",
                      "Deal Timeline",
                      "Demo Scorecard",
                      "Action Items",
                    ].map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white/90"
                      >
                        <Sparkles className="h-3 w-3 text-[#A78BFA]" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. BUILT FOR EVERY TEAM (#teams) */}
          <section id="teams" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Built For Every Team
              </h2>
              <p className="mt-2 text-sm text-white/65">
                Fred helps you prioritize, prepare, and execute work across your team.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {TEAM_TABS.map((tab) => {
                  const active = tab.id === activeTeam;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTeam(tab.id)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? "border-[#7045EA]/60 bg-[#7045EA]/12"
                          : "border-white/10 bg-[#0D0D11] hover:border-white/20"
                      }`}
                    >
                      <h3 className="text-sm font-semibold text-white">{tab.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/60">{tab.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-gradient-to-br from-[#2B155A]/70 via-[#15102E] to-[#0B0B0E] p-6 text-left">
                <div className="mx-auto max-w-2xl rounded-xl bg-white p-5 text-[#111827] shadow-xl">
                  <p className="text-sm font-semibold">{selectedTeam.meeting}</p>
                  <ul className="mt-3 space-y-2 text-xs text-[#374151]">
                    <li>
                      <span className="font-semibold text-emerald-700">Progress:</span>{" "}
                      {selectedTeam.progress}
                    </li>
                    <li>
                      <span className="font-semibold text-amber-700">Risk:</span>{" "}
                      {selectedTeam.risk}
                    </li>
                    <li>
                      <span className="font-semibold text-[#7045EA]">Decision:</span>{" "}
                      {selectedTeam.decision}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 7. ENTERPRISE-GRADE SECURITY */}
          <DarkEmeraldSecuritySection />

          {/* 8. BOTTOM CTA */}
          <MarketingBottomCta
            title="Start Your Day Organized With Personal Assistant"
            primaryLabel="Try Personal Assistant"
            primaryHref="/daily-brief"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
