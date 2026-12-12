"use client";

import Link from "next/link";
import { ArrowLeft, Check, CheckCircle2, Plug, Unplug } from "lucide-react";
import type { IntegrationItem } from "@/lib/integrations-catalog";
import { awardOnboardingReward } from "@/lib/onboarding-rewards";
import { IntegrationIcon } from "./IntegrationIcon";
import { useWorkspace } from "./WorkspaceProvider";

interface IntegrationDetailViewProps {
  integration: IntegrationItem;
}

export function IntegrationDetailView({ integration }: IntegrationDetailViewProps) {
  const { state, updateState } = useWorkspace();
  const isConnected = state.connectedIntegrations.includes(integration.slug);

  const toggleConnection = () => {
    updateState((prev) => {
      const currentlyOn = prev.connectedIntegrations.includes(integration.slug);
      const nextIntegrations = currentlyOn
        ? prev.connectedIntegrations.filter((s) => s !== integration.slug)
        : [...prev.connectedIntegrations, integration.slug];

      const checklistMap: Record<string, string> = {
        gmail: "connect_gmail",
        zoom: "connect_zoom",
        slack: "connect_slack",
      };
      const taskId = checklistMap[integration.slug];
      const nextChecklist =
        !currentlyOn && taskId && !prev.checklistCompletedIds.includes(taskId)
          ? [...prev.checklistCompletedIds, taskId]
          : prev.checklistCompletedIds;

      const nextRewards =
        !currentlyOn && (integration.slug === "slack" || integration.slug === "gmail")
          ? awardOnboardingReward(prev.onboardingRewards, "connect_slack_email", {
              status: "completed",
              detail: `Local demo ${integration.name} connection saved`,
            })
          : prev.onboardingRewards;

      return {
        ...prev,
        connectedIntegrations: nextIntegrations,
        checklistCompletedIds: nextChecklist,
        onboardingRewards: nextRewards,
      };
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <Link
        href="/integrations"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A0A0A0] transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Connectors
      </Link>

      {/* Header Card */}
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#252525] bg-[#161616] p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2B2E3C] bg-[#1C1E27]">
            <IntegrationIcon slug={integration.slug} className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">{integration.name}</h1>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-300">
                Demo Connection
              </span>
              {isConnected && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
                  <Check className="h-3 w-3" />
                  Connected (Demo)
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#A0A0A0]">
              {integration.category} · {integration.tagline}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D4D4D4]">
              {integration.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleConnection}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
            isConnected
              ? "border border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              : "bg-[#7045EA] text-white hover:bg-[#6237DC]"
          }`}
        >
          {isConnected ? (
            <>
              <Unplug className="h-3.5 w-3.5" />
              Disconnect Demo
            </>
          ) : (
            <>
              <Plug className="h-3.5 w-3.5" />
              Connect {integration.name} (Demo)
            </>
          )}
        </button>
      </div>

      {/* Feature Preview & Capabilities Grid (inspired by B8_w6...) */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#252525] bg-[#161616] p-6 lg:col-span-6">
          <h2 className="text-sm font-semibold text-white">What this connector demonstrates</h2>
          <ul className="mt-4 space-y-3 text-xs text-[#D4D4D4]">
            {integration.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-xl border border-[#262626] bg-[#101116] p-3.5 text-[11px] leading-relaxed text-[#A0A0A0]">
            This is a local demonstration state persisted in your workspace settings. No real
            third-party OAuth tokens or external provider webhooks are authorized.
          </div>
        </div>

        <div
          className={`rounded-2xl border bg-gradient-to-br p-5 lg:col-span-6 ${integration.accentClass}`}
        >
          <div className="rounded-xl border border-white/10 bg-[#141414]/95 p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <IntegrationIcon slug={integration.slug} className="h-5 w-5" />
                <span className="text-sm font-semibold text-white">{integration.previewTitle}</span>
              </div>
              <span
                className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                  isConnected ? "justify-end bg-[#7045EA]" : "justify-start bg-[#2A2C36]"
                }`}
              >
                <span className="h-4 w-4 rounded-full bg-white" />
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-[#252525] bg-[#0E0F14] p-3.5 text-xs text-[#D4D4D4]">
              {integration.previewLines.map((line) => (
                <div key={line} className="leading-relaxed">
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
