"use client";

import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { speakerBadgeClass, speakerInitials } from "@/lib/formatters";
import type { ActionItemOut, MeetingDetailOut, SummaryOut } from "@/lib/types";

interface SmartSearchColumnProps {
  meeting: MeetingDetailOut;
  summary: SummaryOut | undefined;
  tasks: ActionItemOut[];
  transcriptSearch: string;
  onTranscriptSearchChange: (q: string) => void;
  selectedSpeaker: string | null;
  onSelectSpeaker: (speaker: string | null) => void;
}

/**
 * Column 1 — Smart Search, AI Filters, Heuristic (Local) Sentiment, and Speaker Analytics
 * (WOnXh... architecture rendered in 2026 Dark Workspace Theme).
 */
export function SmartSearchColumn({
  meeting,
  summary,
  tasks,
  transcriptSearch,
  onTranscriptSearchChange,
  selectedSpeaker,
  onSelectSpeaker,
}: SmartSearchColumnProps) {
  const analytics = meeting.analytics;
  const decisionsCount = (summary?.sections ?? []).filter((s) => s.section_type === "decision").length;
  const chaptersCount = (summary?.sections ?? []).filter((s) => s.section_type === "chapter").length;
  const openTasksCount = tasks.filter((t) => t.status !== "completed").length;

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto bg-[#121212] p-4 text-xs">
      {/* Smart Search + AskFred Header */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
            <Search className="h-3.5 w-3.5 text-violet-400" />
            Smart Search
          </span>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 rounded-md border border-violet-500/35 bg-violet-500/15 px-2 py-1 text-[11px] font-medium text-violet-200 hover:bg-violet-500/25"
          >
            <Sparkles className="h-3 w-3" />
            AskFred
          </Link>
        </div>

        <input
          type="text"
          value={transcriptSearch}
          onChange={(e) => onTranscriptSearchChange(e.target.value)}
          placeholder="Filter transcript keywords..."
          className="mt-2.5 w-full rounded-lg border border-[#262626] bg-[#1A1A1A] px-3 py-2 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
        />
      </div>

      {/* AI Filters (Grounded Counts) */}
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
          AI Filters
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onTranscriptSearchChange("?")}
            className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20"
          >
            Questions
          </button>
          <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200">
            Tasks · {openTasksCount}
          </span>
          <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-200">
            Chapters · {chaptersCount}
          </span>
          <span className="rounded-full border border-pink-500/30 bg-pink-500/10 px-2.5 py-1 text-[11px] font-medium text-pink-200">
            Decisions · {decisionsCount}
          </span>
        </div>
      </div>

      {/* Heuristic Sentiment Filters (Explicitly labeled Heuristic (Local)) */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
            Sentiment
          </span>
          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9.5px] font-medium text-[#A0A0A0]">
            Heuristic (Local)
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
            Positive · {analytics.sentiment_breakdown?.positive ?? 0}%
          </span>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200">
            Neutral · {analytics.sentiment_breakdown?.neutral ?? 100}%
          </span>
          <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300">
            Negative · {analytics.sentiment_breakdown?.negative ?? 0}%
          </span>
        </div>
      </div>

      {/* Speakers Talk-Time & WPM */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
            Speakers
          </span>
          {selectedSpeaker && (
            <button
              type="button"
              onClick={() => onSelectSpeaker(null)}
              className="text-[10.5px] font-medium text-violet-400 hover:text-violet-300"
            >
              Clear filter
            </button>
          )}
        </div>

        {!analytics.analytics_available ? (
          <div className="mt-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] text-amber-200">
            {analytics.unavailable_reason ?? "Analytics unavailable (no source timestamps)."}
          </div>
        ) : (
          <div className="mt-2.5 space-y-2.5">
            <div className="flex justify-between px-1 text-[10px] font-medium uppercase tracking-wider text-[#707070]">
              <span>Speaker</span>
              <span>WPM · Talk Time</span>
            </div>
            {(analytics.speakers ?? []).map((spk) => {
              const active = selectedSpeaker === spk.speaker_label;
              return (
                <button
                  key={spk.speaker_label}
                  type="button"
                  onClick={() => onSelectSpeaker(active ? null : spk.speaker_label)}
                  className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                    active
                      ? "border-violet-500 bg-violet-500/15"
                      : "border-[#252525] bg-[#161616] hover:border-[#343434]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${speakerBadgeClass(
                          spk.speaker_label,
                        )}`}
                      >
                        {speakerInitials(spk.speaker_label)}
                      </span>
                      <span className="truncate font-medium text-white">{spk.speaker_label}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-[#D4D4D4]">
                      {spk.wpm} <span className="text-[#707070]">·</span> {spk.talk_time_percent}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500"
                      style={{ width: `${Math.min(100, spk.talk_time_percent)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Topics */}
      {(meeting.topics ?? []).length > 0 && (
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
            Topics
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(meeting.topics ?? []).map((t) => (
              <span
                key={t.id}
                className="rounded-md border border-[#282B38] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-[#D4D4D4]"
              >
                #{t.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
