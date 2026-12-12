"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Hash, Sparkles } from "lucide-react";
import { SlackIcon } from "@/components/ui/BrandIcons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useMeetingsList } from "@/hooks/useMeetingsApi";

export default function SlackAssistantPage() {
  const { state, toggleIntegration } = useWorkspace();
  const meetingsQuery = useMeetingsList({ page: 1, page_size: 10 });
  const isConnected = state.connectedIntegrations.includes("slack");

  const meetings = meetingsQuery.data?.items ?? [];
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>("");
  const [channel, setChannel] = useState("#product-updates");
  const [copied, setCopied] = useState(false);

  const selectedMeeting =
    meetings.find((m) => m.id === selectedMeetingId) ?? meetings[0] ?? null;

  const slackPayload = selectedMeeting
    ? `*Fireflies Recap — ${selectedMeeting.title}* (${channel})\n• *Platform:* ${selectedMeeting.platform.replace("_", " ")}\n• *Participants:* ${(selectedMeeting.participants ?? []).map((p) => p.display_name).join(", ") || "Team"}\n• *Overview:* ${selectedMeeting.description ?? "Open full transcript & action items in Fireflies."}`
    : "";

  return (
    <div className="h-full overflow-y-auto bg-[#111111] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Top Centered Pill (screenshot-133443) */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#1A1A1A] px-3.5 py-1 text-xs font-medium text-white">
            <SlackIcon className="h-3.5 w-3.5" />
            Slack Assistant
          </span>
        </div>

        {/* Hero & Thread Preview Card (screenshot-133443) */}
        <section className="flex flex-col items-center text-center">
          <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#161616] p-4 text-left shadow-xl">
            <div className="flex items-center gap-2 text-xs">
              <SlackIcon className="h-4 w-4" />
              <span className="font-semibold text-white">Sam</span>
              <span className="text-[11px] text-[#A0A0A0]">
                <span className="text-sky-400">@Fireflies</span> summarize the conversation
              </span>
            </div>
            <div className="mt-3 rounded-xl border border-[#262626] bg-[#1D1D1D] p-3 text-xs">
              <div className="font-semibold text-white">Fireflies · Summary of the thread</div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-[#B5B5B5]">
                <li>Sam confirmed the Q1 rollout timeline and FTS5 search milestone.</li>
                <li>Action items assigned and synced to Task Manager.</li>
              </ul>
            </div>
          </div>

          <h1 className="mt-6 text-[22px] font-medium tracking-[-0.02em] text-[#F2F2F2]">Bring Fireflies into Slack</h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A0A0A0]">
            Tag @Fireflies for answers, summaries, and recaps. Live Slack OAuth webhooks are
            simulated locally in this demo workspace.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => toggleIntegration("slack")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isConnected
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  : "bg-[#7045EA] text-white hover:bg-[#6237DC]"
              }`}
            >
              {isConnected ? "Slack Demo Connected (Disconnect)" : "Connect Slack (Demo)"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/integrations/slack"
              className="rounded-lg border border-[#2C2C2C] px-3.5 py-2 text-xs text-[#D4D4D4] hover:bg-white/5"
            >
              Manage
            </Link>
          </div>
        </section>

        {/* Functional Slack Recap Formatter (Backed by Persisted Meetings) */}
        <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-violet-400" />
                Format Slack Channel Recap from Persisted Meeting
              </h2>
              <p className="mt-0.5 text-[11px] text-[#A0A0A0]">
                Copy formatted Slack mrkdwn built from your SQLite meeting record (demo preview).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-white">
                <Hash className="h-3 w-3 text-[#A0A0A0]" />
                <input
                  type="text"
                  value={channel.replace(/^#/, "")}
                  onChange={(e) => setChannel(`#${e.target.value.replace(/^#/, "")}`)}
                  className="w-28 bg-transparent focus:outline-none"
                />
              </div>
              <select
                aria-label="Select meeting for Slack recap"
                value={selectedMeeting?.id ?? ""}
                onChange={(e) => setSelectedMeetingId(e.target.value)}
                className="rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-1.5 text-xs text-white"
              >
                {meetings.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#252525] bg-[#101010] p-4 font-mono text-xs leading-relaxed text-[#E5E7EB]">
            {slackPayload || "No meetings available yet."}
          </pre>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={!slackPayload}
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(slackPayload);
                }
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6237DC] disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied Slack Recap" : "Copy Slack Recap"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
