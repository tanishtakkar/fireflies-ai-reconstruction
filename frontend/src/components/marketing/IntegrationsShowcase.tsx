"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { Briefcase, FolderKanban, Users, Zap } from "lucide-react";

interface EcoIcon {
  name: string;
  abbr: string;
  accent: string;
  wide?: boolean;
}

const MARQUEE_ROW_1: EcoIcon[] = [
  { name: "Monday", abbr: "Mo", accent: "bg-rose-500" },
  { name: "MS Teams", abbr: "T", accent: "bg-indigo-500" },
  { name: "Claude", abbr: "✦", accent: "bg-amber-500" },
  { name: "Asana", abbr: "•••", accent: "bg-pink-500", wide: true },
  { name: "Aircall", abbr: "Ac", accent: "bg-rose-400", wide: true },
  { name: "Ashby", abbr: "A", accent: "bg-violet-600" },
  { name: "Salesforce", abbr: "SF", accent: "bg-sky-500" },
  { name: "Greenhouse", abbr: "g", accent: "bg-emerald-500" },
];

const MARQUEE_ROW_2: EcoIcon[] = [
  { name: "Zapier", abbr: "Z", accent: "bg-orange-500" },
  { name: "Notion", abbr: "N", accent: "bg-zinc-900" },
  { name: "Linear", abbr: "Ln", accent: "bg-indigo-600" },
  { name: "HubSpot", abbr: "HS", accent: "bg-orange-500", wide: true },
  { name: "Vercel", abbr: "▲", accent: "bg-black" },
  { name: "Jira", abbr: "Jr", accent: "bg-blue-500" },
  { name: "Airtable", abbr: "At", accent: "bg-cyan-500" },
  { name: "Todoist", abbr: "Td", accent: "bg-red-500" },
];

const MARQUEE_ROW_3: EcoIcon[] = [
  { name: "WhatsApp", abbr: "W", accent: "bg-emerald-500" },
  { name: "Slack", abbr: "#", accent: "bg-fuchsia-600" },
  { name: "ClickUp", abbr: "Cu", accent: "bg-violet-500" },
  { name: "Skype", abbr: "S", accent: "bg-sky-500" },
  { name: "Outlook", abbr: "O", accent: "bg-blue-600" },
  { name: "Gmail", abbr: "M", accent: "bg-rose-500" },
  { name: "OpenAI", abbr: "◎", accent: "bg-zinc-800" },
  { name: "Google Docs", abbr: "≡", accent: "bg-blue-500" },
];

function MarqueeRow({
  items,
  direction,
  durationSec,
}: {
  items: EcoIcon[];
  direction: "left" | "right";
  durationSec: number;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden py-2">
      <div
        className={`flex w-max items-center gap-4 ${
          direction === "left" ? "ff-marquee-left" : "ff-marquee-right"
        }`}
        style={{ animationDuration: `${durationSec}s` }}
      >
        {doubled.map((item, idx) => (
          <div
            key={`${item.name}-${idx}`}
            title={item.name}
            className={`flex h-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.08] px-4 shadow-sm backdrop-blur-md ${
              item.wide ? "w-28 sm:w-32" : "w-16 sm:w-20"
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white shadow ${item.accent}`}
            >
              {item.abbr}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IntegrationsShowcase() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 6).toFixed(2)),
      ry: Number((x * 6).toFixed(2)),
    });
  };

  return (
    <>
      {/* 7. WORKS WITH THE TOOLS YOU ALREADY USE + ANIMATED INTEGRATION ECOSYSTEM */}
      <section id="integrations" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Works With The Tools You Already Use.
            </h2>
            <p className="mt-3 text-sm text-white/60 sm:text-base">
              Keep your CRM, project trackers, and hiring workflows updated automatically after
              every conversation.
            </p>
          </div>

          {/* 3-Column Tool Category Intro (matches reference above ecosystem panel) */}
          <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
                <Briefcase className="h-4 w-4" />
                CRM Workflows
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Sync sales calls and deal updates to HubSpot, Salesforce, and modern CRMs.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                <FolderKanban className="h-4 w-4" />
                Project Management
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Turn action items into tasks across Jira, Asana, Linear, and Trello.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Users className="h-4 w-4" />
                Recruiting &amp; ATS
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Send interview notes and structured scorecards to Ashby, Greenhouse, and more.
              </p>
            </div>
          </div>

          {/* Wide Deep-Blue -> Purple -> Magenta Animated Integration Ecosystem Panel */}
          <div
            onMouseMove={handlePointerMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="relative mt-10 overflow-hidden rounded-[28px] border border-white/10 py-14 shadow-2xl sm:py-20"
            style={{
              background:
                "linear-gradient(180deg, #0E358F 0%, #1C2D7B 38%, #2E1B5E 72%, #1B0D2B 100%)",
            }}
          >
            {/* Atmospheric Ambient Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(50% 45% at 50% 50%, rgba(124, 92, 255, 0.25) 0%, rgba(14, 53, 143, 0) 75%)",
              }}
            />

            {/* Continuous 3-Row Horizontal Marquee Icon Ecosystem */}
            <div
              aria-hidden="true"
              data-testid="integration-marquee-rows"
              className="pointer-events-none relative select-none space-y-2 opacity-90"
            >
              <MarqueeRow items={MARQUEE_ROW_1} direction="left" durationSec={36} />
              <MarqueeRow items={MARQUEE_ROW_2} direction="right" durationSec={44} />
              <MarqueeRow items={MARQUEE_ROW_3} direction="left" durationSec={40} />
            </div>

            {/* Central Frosted-Glass Marketing Sync Card with Subtle Cursor Tilt */}
            <div className="relative z-10 mx-auto -mt-[230px] max-w-[440px] px-4 sm:-mt-[256px]">
              <div
                data-testid="ecosystem-glass-card"
                className="rounded-2xl border border-white/25 bg-[#2A3970]/65 p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-transform duration-200 ease-out sm:p-7"
                style={{
                  transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <div className="text-lg font-semibold tracking-tight text-white">
                  Marketing Sync
                </div>
                <div className="mt-0.5 text-xs text-white/75">Dec 12, 11:00</div>

                <div className="mt-5 text-xs font-semibold tracking-wide text-white/90">
                  Priorities
                </div>
                <ul className="mt-3 space-y-3 text-[13px] leading-relaxed text-white/90">
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/85" />
                    <span>Q4 Campaigns: Finalize the key campaigns and creative direction.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/85" />
                    <span>Ad Creatives: Team will work on new variations based on the data.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/85" />
                    <span>Launch Timeline: All teams to share their timelines and dependencies.</span>
                  </li>
                </ul>

                {/* Restrained loading/progress bars matching reference */}
                <div className="mt-5 space-y-2.5 opacity-45">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    <div className="h-2.5 w-4/5 rounded-full bg-white/30" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    <div className="h-2.5 w-3/5 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-white/40">
            Illustrative marketing ecosystem preview — configure local demo connectors in{" "}
            <Link href="/product/integrations" className="underline hover:text-white/70">
              Fireflies Integrations
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 8. SUPERCHARGE YOUR MEETINGS WITH FIREFLIES APPS (Preserved) */}
      <section
        id="apps"
        className="border-y border-white/5 bg-[#090414] px-4 py-20 text-center sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-400">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-tight">
            Supercharge your meetings with Fireflies apps.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#B6B9C8]">
            Use AI to automate actions from meetings. Answer questions, customize notes, and
            generate content with a click.
          </p>
          <div className="mt-8">
            <Link
              href="/auth/signup"
              className="inline-flex items-center rounded-lg bg-[#7C5CFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6B46FF]"
            >
              Try AskFred
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
