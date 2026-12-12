"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Mail, Sparkles } from "lucide-react";
import { GmailIcon } from "@/components/ui/BrandIcons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useMeetingsList } from "@/hooks/useMeetingsApi";

export default function EmailAssistantPage() {
  const { state, toggleIntegration } = useWorkspace();
  const meetingsQuery = useMeetingsList({ page: 1, page_size: 10 });
  const isConnected = state.connectedIntegrations.includes("gmail");

  const meetings = meetingsQuery.data?.items ?? [];
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const selectedMeeting =
    meetings.find((m) => m.id === selectedMeetingId) ?? meetings[0] ?? null;

  const draftBody = selectedMeeting
    ? `Subject: Follow-up & Recap — ${selectedMeeting.title}\n\nHi team,\n\nThanks for joining "${selectedMeeting.title}". Here is a quick follow-up recap generated from our persisted Fireflies workspace:\n\n• Platform: ${selectedMeeting.platform.replace("_", " ")}\n• Participants: ${(selectedMeeting.participants ?? []).map((p) => p.display_name).join(", ") || "Workspace team"}\n• Summary: ${selectedMeeting.description ?? "Full transcript and action items are available in Fireflies."}\n\nPlease reply if any action items or owners need adjustment.\n\nBest,\n${state.session?.userName ?? "Alex Morgan"}`
    : "";

  return (
    <div className="h-full overflow-y-auto bg-[#111111] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Top Centered Pill (screenshot-133433) */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#1A1A1A] px-3.5 py-1 text-xs font-medium text-white">
            <GmailIcon className="h-3.5 w-3.5" />
            Email Assistant
          </span>
        </div>

        {/* Hero & Inbox Preview Card (screenshot-133433) */}
        <section className="flex flex-col items-center text-center">
          <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#161616] p-4 text-left shadow-xl">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#A0A0A0]">
              <span>Inbox (Visual Demo Preview)</span>
              <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] text-violet-300">
                Auto Label
              </span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-[#1D1D1D] px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 text-[#A0A0A0]" />
                  <span className="font-medium text-white">Billing Alert</span>
                  <span className="text-[#A0A0A0]">Invoice review</span>
                </div>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  Critical
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#1D1D1D] px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 text-[#A0A0A0]" />
                  <span className="font-medium text-white">Janice</span>
                  <span className="text-[#A0A0A0]">Share contract</span>
                </div>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Task
                </span>
              </div>
            </div>
          </div>

          <h1 className="mt-6 text-2xl font-bold text-white">
            Your inbox, sorted before your first coffee.
          </h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A0A0A0]">
            Email Assistant drafts meeting follow-ups from your persisted transcripts. Live Gmail
            OAuth is not connected in this local demo workspace.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => toggleIntegration("gmail")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isConnected
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  : "bg-[#7045EA] text-white hover:bg-[#6237DC]"
              }`}
            >
              {isConnected ? "Gmail Demo Connected (Disconnect)" : "Connect Inbox (Demo)"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/integrations/gmail"
              className="rounded-lg border border-[#2C2C2C] px-3.5 py-2 text-xs text-[#D4D4D4] hover:bg-white/5"
            >
              Configure Rules
            </Link>
          </div>
        </section>

        {/* Functional Meeting Follow-Up Drafter (Backed by Real Persisted Meetings) */}
        <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-violet-400" />
                Draft Follow-Up Email from Persisted Meeting
              </h2>
              <p className="mt-0.5 text-[11px] text-[#A0A0A0]">
                Local template generator using your actual SQLite meeting metadata (no email sent).
              </p>
            </div>
            <select
              aria-label="Select meeting for email draft"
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

          <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#252525] bg-[#101010] p-4 font-sans text-xs leading-relaxed text-[#E5E7EB]">
            {draftBody || "No meetings available yet. Import or create a meeting first."}
          </pre>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={!draftBody}
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(draftBody);
                }
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6237DC] disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied Draft" : "Copy Follow-Up Draft"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
