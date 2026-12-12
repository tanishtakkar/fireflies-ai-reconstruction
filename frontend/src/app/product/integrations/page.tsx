"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowRight, Plug, Sparkles } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const CATEGORIES = [
  "All",
  "Video Conferencing",
  "Calendar",
  "Collaboration",
  "CRM",
  "Storage",
  "Dialers",
  "Audio Recording",
  "Project Management",
  "Notes",
  "Zapier and API",
] as const;

const INTEGRATIONS = [
  { name: "Zoom", category: "Video Conferencing", desc: "Capture, transcribe, and summarize Zoom meetings automatically." },
  { name: "Google Meet", category: "Video Conferencing", desc: "Automatic notes, transcripts, and action items for Google Meet." },
  { name: "Microsoft Teams", category: "Video Conferencing", desc: "Keep enterprise Teams calls searchable across channels." },
  { name: "Google Calendar", category: "Calendar", desc: "Sync upcoming meetings for Meeting Prep and Scheduler links." },
  { name: "Outlook Calendar", category: "Calendar", desc: "Detect scheduled calls and availability windows automatically." },
  { name: "Slack", category: "Collaboration", desc: "Route meeting recaps and AskFred answers straight into Slack channels." },
  { name: "HubSpot", category: "CRM", desc: "Log call summaries, deal risks, and next steps to CRM contacts." },
  { name: "Salesforce", category: "CRM", desc: "Keep opportunity timelines updated with structured call takeaways." },
  { name: "Google Drive", category: "Storage", desc: "Archive exported transcripts and summaries alongside team docs." },
  { name: "Dropbox", category: "Storage", desc: "Organize meeting records and shared audio assets in one place." },
  { name: "Aircall & RingCentral", category: "Dialers", desc: "Reference dialer workflow support for outbound and support calls." },
  { name: "Transcript & Audio Import", category: "Audio Recording", desc: "Upload .txt, .vtt, or .srt transcripts directly into your workspace." },
  { name: "Linear", category: "Project Management", desc: "Turn meeting action items into tracked engineering issues." },
  { name: "Asana & Jira", category: "Project Management", desc: "Push follow-ups and sprint deliverables straight to project boards." },
  { name: "Notion", category: "Notes", desc: "Sync structured meeting notes and SOP guides into team wikis." },
  { name: "Zapier, MCP & REST API", category: "Zapier and API", desc: "Connect FastAPI endpoints and MCP connectors to custom automations." },
];

function IntegrationsCatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawCategory = searchParams.get("category") ?? "All";
  const activeCategory = CATEGORIES.includes(rawCategory as (typeof CATEGORIES)[number])
    ? rawCategory
    : "All";

  const filtered = useMemo(() => {
    if (activeCategory === "All") return INTEGRATIONS;
    return INTEGRATIONS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <section className="bg-black px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  const next =
                    cat === "All"
                      ? "/product/integrations"
                      : `/product/integrations?category=${encodeURIComponent(cat)}`;
                  router.push(next, { scroll: false });
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#7045EA] bg-[#7045EA] text-white"
                    : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D0D11] p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA]/20 text-[#C4B5FD]">
                    <Plug className="h-4 w-4" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/60">
                    {item.category}
                  </span>
                </div>
                <h2 className="mt-4 text-sm font-semibold text-white">{item.name}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/60">{item.desc}</p>
              </div>
              <Link
                href="/auth/signup"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#A78BFA] hover:text-white"
              >
                Configure in Free Demo
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-white/45">
          Local workspace note: Integrations run as persisted demo connector configurations in
          SQLite without requiring third-party OAuth credentials.
        </p>
      </div>
    </section>
  );
}

export default function IntegrationsMarketingPage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0520] via-[#150D38] to-black px-4 pb-12 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7045EA]/40 bg-[#7045EA]/15 px-3.5 py-1 text-xs font-medium text-[#E9D5FF]">
                <Sparkles className="h-3.5 w-3.5" />
                Connected Meeting Ecosystem
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Integrations
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Connect your conferencing apps, calendars, CRM, project trackers, and APIs so every
                meeting turns into automatic action across your stack.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E35D4]"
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
            </div>
          </section>

          <Suspense fallback={<div className="bg-black py-16 text-center text-xs text-white/50">Loading integrations…</div>}>
            <IntegrationsCatalogInner />
          </Suspense>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Connect Your Stack In Minutes"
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
