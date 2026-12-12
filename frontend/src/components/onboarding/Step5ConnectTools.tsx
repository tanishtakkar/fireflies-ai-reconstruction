"use client";

import { ArrowRight, Check, Rss } from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { FredMascot } from "@/components/ui/FredMascot";

interface Step5ConnectToolsProps {
  connectedIntegrations: string[];
  onToggleIntegration: (slug: string) => void;
  onFinish: () => void;
}

const TOOL_ROWS = [
  {
    slug: "gmail",
    name: "Gmail",
    desc: "Context from your inbox",
    icon: <GmailIcon className="h-5 w-5" />,
  },
  {
    slug: "slack",
    name: "Slack",
    desc: "Context from your threads & channels",
    icon: <SlackIcon className="h-5 w-5" />,
  },
];

export function Step5ConnectToolsLeft({
  connectedIntegrations,
  onToggleIntegration,
  onFinish,
}: Step5ConnectToolsProps) {
  return (
    <div className="max-w-[480px]">
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
        Connect your tools to get full context
      </h1>
      <p className="mt-2 text-sm text-[#9CA3AF]">
        Bring context from your emails and Slack conversations
      </p>

      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-300">
        Demo Connections — Local workspace simulation (no live external OAuth)
      </div>

      {/* Gmail & Slack Rows (download (7).png) */}
      <div className="mt-7 space-y-4">
        {TOOL_ROWS.map((tool) => {
          const isConnected = connectedIntegrations.includes(tool.slug);
          return (
            <div
              key={tool.slug}
              className="flex items-center justify-between gap-4 rounded-xl border border-[#23252F] bg-[#14151A] px-4 py-3.5"
            >
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#262834] bg-[#1B1C23]">
                  {tool.icon}
                </span>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span>{tool.name}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-[#9CA3AF]">
                      Demo
                    </span>
                  </div>
                  <div className="text-xs text-[#9CA3AF]">{tool.desc}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleIntegration(tool.slug)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  isConnected
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20"
                    : "bg-[#3C2F72] text-violet-100 hover:bg-[#4D3D91]"
                }`}
              >
                {isConnected ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Connected
                  </>
                ) : (
                  "Connect"
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onFinish}
          className="rounded-lg border border-[#2A2C36] bg-[#181920] px-5 py-2.5 text-sm font-medium text-[#D1D5DB] transition-colors hover:bg-[#22242E] hover:text-white"
        >
          Skip
        </button>

        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6B3BF5]"
        >
          Open Free Dashboard
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Step5ConnectToolsRight({
  connectedIntegrations,
}: {
  connectedIntegrations: string[];
}) {
  const hasGmail = connectedIntegrations.includes("gmail");
  const hasSlack = connectedIntegrations.includes("slack");

  return (
    <div className="relative w-full max-w-[380px]">
      {/* Daily Brief Card (download (7).png) */}
      <div className="rounded-2xl border border-[#23252F] bg-[#15161C] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Rss className="h-4 w-4 text-violet-400" />
            <span>Daily Brief</span>
          </div>
          <div className="flex items-center gap-2">
            <FirefliesLogo showWordmark={false} size={15} />
            <span className={hasSlack ? "opacity-100" : "opacity-40"}>
              <SlackIcon className="h-4 w-4" />
            </span>
            <span className={hasGmail ? "opacity-100" : "opacity-40"}>
              <GmailIcon className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="mt-5 text-xs font-medium text-[#9CA3AF]">Blockers</div>
        <ul className="mt-3 space-y-4 text-xs">
          <li>
            <div className="flex items-center gap-2 font-semibold text-white">
              <span>• Webhook retry logic</span>
              <FirefliesLogo showWordmark={false} size={12} />
            </div>
            <p className="mt-1 pl-3 text-[#9CA3AF]">
              QA is still seeing duplicate event deliveries in staging.
            </p>
          </li>
          <li>
            <div className="flex items-center gap-2 font-semibold text-white">
              <span>• Release candidate build</span>
              <SlackIcon className="h-3.5 w-3.5" />
            </div>
            <div className="mt-2 ml-3 h-2 w-4/5 rounded-full bg-[#242630]" />
          </li>
          <li>
            <div className="flex items-center gap-2 font-semibold text-[#9CA3AF]">
              <span>• Keynote script</span>
              <FirefliesLogo showWordmark={false} size={12} />
            </div>
            <div className="mt-2 ml-3 h-2 w-3/5 rounded-full bg-[#20222B]" />
          </li>
        </ul>
      </div>

      <div className="pointer-events-none absolute -bottom-6 right-0 sm:-right-4">
        <FredMascot pose="headset" className="h-24 w-24" />
      </div>
    </div>
  );
}
