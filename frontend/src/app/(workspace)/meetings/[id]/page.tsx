"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useMeetingDetail,
  useMeetingSummary,
  useMeetingTasks,
  useMeetingTranscript,
} from "@/hooks/useMeetingsApi";
import { usePlaybackSync } from "@/hooks/usePlaybackSync";
import { MeetingDetailHeader } from "@/components/meetings/MeetingDetailHeader";
import { SmartSearchColumn } from "@/components/meetings/SmartSearchColumn";
import { SummaryAndTasksColumn } from "@/components/meetings/SummaryAndTasksColumn";
import { TranscriptColumn } from "@/components/meetings/TranscriptColumn";
import { PlaybackBar } from "@/components/meetings/PlaybackBar";

export default function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const initialTimeMs = Number(searchParams.get("t") ?? "0") || 0;

  const meetingQuery = useMeetingDetail(id);
  const transcriptQuery = useMeetingTranscript(id);
  const summaryQuery = useMeetingSummary(id);
  const tasksQuery = useMeetingTasks(id);

  const [transcriptSearch, setTranscriptSearch] = useState("");
  const [selectedSpeaker, setSelectedSpeaker] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"insights" | "summary" | "transcript">("transcript");

  const segments = transcriptQuery.data?.segments ?? [];
  const hasSourceTimestamps =
    transcriptQuery.data?.has_source_timestamps ?? meetingQuery.data?.has_source_timestamps ?? false;

  const playback = usePlaybackSync({
    segments,
    durationMs: meetingQuery.data?.duration_ms ?? 0,
    hasSourceTimestamps,
    initialTimeMs,
  });

  if (meetingQuery.isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-[#9CA3AF]">
        Loading meeting intelligence workspace...
      </div>
    );
  }

  if (meetingQuery.isError || !meetingQuery.data) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center text-xs">
        <h1 className="text-base font-semibold text-white">Meeting not found</h1>
        <p className="mt-2 text-[#9CA3AF]">
          {meetingQuery.error?.message ?? "This meeting may have been deleted."}
        </p>
        <Link
          href="/meetings"
          className="mt-5 inline-block rounded-lg bg-[#7C4DFF] px-4 py-2 font-semibold text-white"
        >
          Back to Meetings Library
        </Link>
      </div>
    );
  }

  const meeting = meetingQuery.data;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0E0F14]">
      <MeetingDetailHeader
        meeting={meeting}
        onRefresh={() => void meetingQuery.refetch()}
      />

      {/* Mobile / Tablet 3-Tab Switcher */}
      <div className="flex shrink-0 border-b border-[#1E2028] bg-[#131419] px-3 text-xs lg:hidden">
        {[
          { id: "insights" as const, label: "Smart Search & Speakers" },
          { id: "summary" as const, label: "Summary & Tasks" },
          { id: "transcript" as const, label: "Transcript" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMobileTab(t.id)}
            className={`flex-1 border-b-2 py-2.5 text-center font-semibold ${
              mobileTab === t.id
                ? "border-[#7C4DFF] text-white"
                : "border-transparent text-[#9CA3AF]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Three Independently Scrollable Columns on Desktop (lg:grid-cols-12) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Column 1: Smart Search & Speaker Intelligence */}
        <div
          className={`min-h-0 overflow-hidden border-r border-[#1E2028] lg:col-span-3 lg:block ${
            mobileTab === "insights" ? "block" : "hidden"
          }`}
        >
          <SmartSearchColumn
            meeting={meeting}
            summary={summaryQuery.data}
            tasks={tasksQuery.data ?? []}
            transcriptSearch={transcriptSearch}
            onTranscriptSearchChange={setTranscriptSearch}
            selectedSpeaker={selectedSpeaker}
            onSelectSpeaker={setSelectedSpeaker}
          />
        </div>

        {/* Column 2: AI Summary & Action Items */}
        <div
          className={`min-h-0 overflow-hidden border-r border-[#1E2028] lg:col-span-4 lg:block ${
            mobileTab === "summary" ? "block" : "hidden"
          }`}
        >
          <SummaryAndTasksColumn
            meetingId={meeting.id}
            summary={summaryQuery.data}
            tasks={tasksQuery.data ?? []}
            hasSourceTimestamps={hasSourceTimestamps}
            currentTimeMs={playback.currentTimeMs}
            onSeekTo={(ms) => {
              playback.seekTo(ms);
              setMobileTab("transcript");
            }}
            onRefreshSummary={() => void summaryQuery.refetch()}
          />
        </div>

        {/* Column 3: Interactive Synchronized Transcript */}
        <div
          className={`min-h-0 overflow-hidden lg:col-span-5 lg:block ${
            mobileTab === "transcript" ? "block" : "hidden"
          }`}
        >
          <TranscriptColumn
            meetingId={meeting.id}
            segments={segments}
            hasSourceTimestamps={hasSourceTimestamps}
            activeSegmentIds={playback.activeSegmentIds}
            primarySegmentId={playback.primarySegmentId}
            autoScrollEnabled={playback.autoScrollEnabled}
            onPauseAutoScroll={playback.pauseAutoScroll}
            onResumeAutoScroll={playback.resumeAutoScroll}
            onSeekTo={playback.seekTo}
            searchQuery={transcriptSearch}
            onSearchQueryChange={setTranscriptSearch}
            selectedSpeaker={selectedSpeaker}
            onRefreshTranscript={() => void transcriptQuery.refetch()}
          />
        </div>
      </div>

      <PlaybackBar playback={playback} />
    </div>
  );
}
