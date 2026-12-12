"use client";

import Link from "next/link";
import {
  BarChart2,
  CheckCircle2,
  Clock,
  MessageSquareText,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { useAnalyticsOverview } from "@/hooks/useDashboardApi";

export default function AnalyticsPage() {
  const analyticsQuery = useAnalyticsOverview();
  const data = analyticsQuery.data;

  return (
    <div className="h-full overflow-y-auto bg-[#111111] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.015em] text-[#F2F2F2]">
              <BarChart2 className="h-5 w-5 text-violet-400" />
              Workspace &amp; Conversation Analytics
            </h1>
            <p className="mt-1 text-xs text-[#A0A0A0]">
              {data?.source_notice ?? "Loading persisted SQLite metrics..."}
            </p>
          </div>
          <Link
            href="/plan"
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Compare Business Analytics (Info)
          </Link>
        </div>

        {/* Non-blocking Informational Banner (honors Free-Plan guarantee vs screenshot-134043) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-[#1C1732] via-[#181726] to-[#161616] px-5 py-3.5 text-xs">
          <div>
            <span className="font-semibold text-white">Free Forever Analytics Unlocked: </span>
            <span className="text-[#B5B5B5]">
              All workspace meeting, transcript, topic, and speaker metrics below are computed live
              from your SQLite database with zero paywall lockout.
            </span>
          </div>
        </div>

        {analyticsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl border border-[#252525] bg-[#161616]" />
            ))}
          </div>
        ) : data ? (
          <>
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#252525] bg-[#161616] p-4">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Total Meetings</span>
                  <Video className="h-4 w-4 text-violet-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">{data.total_meetings}</div>
              </div>
              <div className="rounded-2xl border border-[#252525] bg-[#161616] p-4">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Captured Duration</span>
                  <Clock className="h-4 w-4 text-sky-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {data.total_duration_minutes} min
                </div>
              </div>
              <div className="rounded-2xl border border-[#252525] bg-[#161616] p-4">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Transcript Segments</span>
                  <MessageSquareText className="h-4 w-4 text-pink-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {data.total_transcript_segments}
                </div>
              </div>
              <div className="rounded-2xl border border-[#252525] bg-[#161616] p-4">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Task Completion</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {data.task_completion_rate}%
                </div>
                <div className="mt-0.5 text-[11px] text-[#A0A0A0]">
                  {data.completed_tasks} of {data.total_tasks} completed
                </div>
              </div>
            </div>

            {/* Two-column Breakdown */}
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Top Speakers */}
              <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Users className="h-4 w-4 text-violet-400" />
                  Top Speakers by Word Volume
                </h2>
                <div className="mt-4 space-y-3">
                  {data.top_speakers.map((sp) => {
                    const maxWords = data.top_speakers[0]?.total_words || 1;
                    const pct = Math.max(8, Math.round((sp.total_words / maxWords) * 100));
                    return (
                      <div key={sp.speaker_label} className="text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-white">{sp.speaker_label}</span>
                          <span className="text-[#A0A0A0]">
                            {sp.total_words} words · {sp.segments_count} segments ·{" "}
                            {sp.meetings_count} calls
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#252525]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Topics & Platforms */}
              <div className="space-y-5">
                <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                  <h2 className="text-sm font-semibold text-white">Top Meeting Topics</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.top_topics.map((t) => (
                      <span
                        key={t.topic}
                        className="rounded-lg border border-[#2B2B2B] bg-[#1B1B1B] px-3 py-1.5 text-xs text-[#E5E7EB]"
                      >
                        #{t.topic}{" "}
                        <span className="ml-1 font-semibold text-violet-300">{t.count}</span>
                      </span>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                  <h2 className="text-sm font-semibold text-white">Capture Platforms</h2>
                  <div className="mt-3 space-y-2 text-xs">
                    {data.platforms.map((p) => (
                      <div
                        key={p.platform}
                        className="flex items-center justify-between rounded-lg bg-[#1B1B1B] px-3 py-2"
                      >
                        <span className="capitalize text-white">
                          {p.platform.replace("_", " ")}
                        </span>
                        <span className="font-semibold text-violet-300">
                          {p.count} meeting{p.count === 1 ? "" : "s"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
