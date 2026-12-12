"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Layers,
  ListTodo,
  Mic,
  Plus,
  RefreshCw,
  Rss,
  Settings,
  Sparkles,
  Video,
} from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { useDailyBrief } from "@/hooks/useDashboardApi";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { apiRequest } from "@/lib/api-client";
import type { SearchResponseOut } from "@/lib/types";

export default function DailyBriefPage() {
  const { state, toggleIntegration } = useWorkspace();
  const briefQuery = useDailyBrief();
  const [dateScope, setDateScope] = useState<"Today" | "This Week">("Today");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [webSearchOn, setWebSearchOn] = useState(false);
  const [memoryOn, setMemoryOn] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [qaReply, setQaReply] = useState<string | null>(null);
  const [qaLoading, setQaLoading] = useState(false);

  const brief = briefQuery.data;

  const handleAsk = async () => {
    const q = prompt.trim();
    if (!q) return;
    setQaLoading(true);
    try {
      const res = await apiRequest<SearchResponseOut>(
        `/api/v1/search?q=${encodeURIComponent(q)}&scope=all&limit=5`,
      );
      const hits = res.hits ?? [];
      if (hits.length === 0) {
        setQaReply(`No persisted meeting records matched "${q}". Try searching a topic or speaker from your Meetings Library.`);
      } else {
        const lines = hits.map(
          (h) => `• [${h.meeting_title}] ${h.speaker_label ? `${h.speaker_label}: ` : ""}${h.snippet}`,
        );
        setQaReply(`Grounded matches from persisted SQLite workspace (${res.total} total):\n${lines.join("\n")}`);
      }
      setPrompt("");
    } catch (err) {
      setQaReply(err instanceof Error ? err.message : "Failed to query workspace.");
    } finally {
      setQaLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#111111]">
      <div className="flex-1 overflow-y-auto px-4 pb-8 pt-6 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Top Centered Pill (screenshot-133230) */}
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#1A1A1A] px-3.5 py-1 text-xs font-medium text-white">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet-500/20 text-violet-300">
                <Rss className="h-2.5 w-2.5" />
              </span>
              Daily Brief
            </span>
          </div>

          {/* Header Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-lg">
                <Rss className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">Daily Brief</h1>
                <div className="flex items-center gap-2 text-xs text-[#A0A0A0]">
                  <button
                    type="button"
                    onClick={() => setDateScope((s) => (s === "Today" ? "This Week" : "Today"))}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    {dateScope}
                    <ChevronDown className="h-3 w-3" />
                  </button>
                  <span>·</span>
                  <span>
                    {brief ? `${brief.total_meetings_analyzed} persisted meetings analyzed` : "Loading..."}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => briefQuery.refetch()}
                aria-label="Refresh Daily Brief"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#D4D4D4] hover:bg-[#1E2029] hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${briefQuery.isFetching ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <Link
                href="/integrations/slack"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#D4D4D4] hover:bg-[#1E2029]"
              >
                <SlackIcon className="h-3.5 w-3.5" />
                {state.connectedIntegrations.includes("slack") ? "Slack Connected (Demo)" : "Connect Slack"}
              </Link>
              <Link
                href="/integrations/gmail"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#D4D4D4] hover:bg-[#1E2029]"
              >
                <GmailIcon className="h-3.5 w-3.5" />
                {state.connectedIntegrations.includes("gmail") ? "Gmail Connected (Demo)" : "Connect Gmail"}
              </Link>
            </div>
          </div>

          {briefQuery.isLoading ? (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl border border-[#252525] bg-[#161616]" />
              ))}
            </div>
          ) : briefQuery.isError ? (
            <div className="mt-8 rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-200">
              Failed to load Daily Brief: {briefQuery.error.message}
            </div>
          ) : brief ? (
            <div className="mt-6 space-y-6">
              {/* Honest Provenance Notice */}
              <div className="flex items-center justify-between rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-2.5 text-[11px] text-violet-200/90">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  {brief.source_notice}
                </span>
              </div>

              {/* KPI Strip */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#252525] bg-[#161616] p-4">
                  <div className="text-[11px] text-[#A0A0A0]">Meetings Analyzed</div>
                  <div className="mt-1 text-2xl font-bold text-white">{brief.total_meetings_analyzed}</div>
                </div>
                <div className="rounded-xl border border-[#252525] bg-[#161616] p-4">
                  <div className="text-[11px] text-[#A0A0A0]">Open Action Items</div>
                  <div className="mt-1 text-2xl font-bold text-white">{brief.open_tasks_count}</div>
                </div>
                <div className="rounded-xl border border-[#252525] bg-[#161616] p-4">
                  <div className="text-[11px] text-[#A0A0A0]">High-Priority Follow-Ups</div>
                  <div className="mt-1 text-2xl font-bold text-amber-300">{brief.high_priority_tasks_count}</div>
                </div>
              </div>

              {/* Two-column Brief Details */}
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Recent Meetings */}
                <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Video className="h-4 w-4 text-violet-400" />
                      Recent Meeting Recaps
                    </h2>
                    <Link href="/meetings" className="text-xs text-violet-300 hover:underline">
                      View all
                    </Link>
                  </div>
                  <div className="mt-3.5 space-y-3">
                    {brief.recent_meetings.map((m) => (
                      <Link
                        key={m.meeting_id}
                        href={`/meetings/${m.meeting_id}`}
                        className="block rounded-xl border border-[#252525] bg-[#1B1B1B] p-3.5 transition-colors hover:border-violet-500/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-white">{m.title}</span>
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] capitalize text-[#A0A0A0]">
                            {m.platform.replace("_", " ")}
                          </span>
                        </div>
                        {m.overview && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A0A0A0]">
                            {m.overview}
                          </p>
                        )}
                        <div className="mt-2 text-[11px] text-violet-300">
                          {m.open_tasks_count} open task{m.open_tasks_count === 1 ? "" : "s"}
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>

                {/* Priority Action Items + Key Decisions */}
                <div className="space-y-5">
                  <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                        <ListTodo className="h-4 w-4 text-emerald-400" />
                        Priority Action Items
                      </h2>
                      <Link href="/tasks" className="text-xs text-violet-300 hover:underline">
                        Open Task Manager
                      </Link>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {brief.priority_tasks.slice(0, 6).map((t) => (
                        <li
                          key={t.task_id}
                          className="flex items-start justify-between gap-2 rounded-lg border border-[#252525] bg-[#1B1B1B] px-3 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <Link
                              href={`/meetings/${t.meeting_id}`}
                              className="font-medium text-white hover:text-violet-300"
                            >
                              {t.title}
                            </Link>
                            <div className="mt-0.5 text-[11px] text-[#A0A0A0]">
                              {t.meeting_title}
                              {t.owner_name ? ` · ${t.owner_name}` : ""}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                              t.priority === "high"
                                ? "bg-rose-500/15 text-rose-300"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {t.priority}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-2xl border border-[#252525] bg-[#161616] p-5">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                      <CheckCircle2 className="h-4 w-4 text-sky-400" />
                      Key Decisions Captured
                    </h2>
                    <ul className="mt-3 space-y-2 text-xs text-[#D4D4D4]">
                      {brief.key_decisions.slice(0, 5).map((d, idx) => (
                        <li key={idx} className="rounded-lg bg-white/[0.03] px-3 py-2 leading-relaxed">
                          {d}
                        </li>
                      ))}
                    </ul>
                    {brief.top_topics.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {brief.top_topics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-full border border-[#2B2B2B] bg-[#191B24] px-2.5 py-0.5 text-[11px] text-[#B5B5B5]"
                          >
                            #{topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              </div>

              {/* Grounded Brief Q&A Reply */}
              {qaReply && (
                <div className="whitespace-pre-line rounded-xl border border-violet-500/30 bg-[#171822] p-4 text-xs leading-relaxed text-[#E5E7EB]">
                  {qaReply}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Docked Composer + Connectors/Tools Popover (screenshot-133242) */}
      <div className="relative border-t border-[#1F1F1F] bg-[#111111] px-4 py-3">
        <div className="relative mx-auto max-w-3xl">
          {toolsOpen && (
            <div className="absolute bottom-14 left-0 z-40 w-60 rounded-xl border border-[#2B2B2B] bg-[#161616] p-2 text-xs shadow-2xl">
              <div className="space-y-1">
                <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[#D4D4D4] hover:bg-white/5">
                  <span>Web Search (Demo)</span>
                  <input
                    type="checkbox"
                    checked={webSearchOn}
                    onChange={(e) => setWebSearchOn(e.target.checked)}
                    className="accent-violet-500"
                  />
                </label>
                {(["gmail", "slack", "hubspot", "notion"] as const).map((slug) => {
                  const connected = state.connectedIntegrations.includes(slug);
                  return (
                    <label
                      key={slug}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 capitalize text-[#D4D4D4] hover:bg-white/5"
                    >
                      <span>{slug}</span>
                      <input
                        type="checkbox"
                        checked={connected}
                        onChange={() => toggleIntegration(slug)}
                        className="accent-violet-500"
                      />
                    </label>
                  );
                })}
                <div className="my-1 border-t border-[#262626]" />
                <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[#D4D4D4] hover:bg-white/5">
                  <span>Workspace Memory</span>
                  <input
                    type="checkbox"
                    checked={memoryOn}
                    onChange={(e) => setMemoryOn(e.target.checked)}
                    className="accent-violet-500"
                  />
                </label>
                <Link
                  href="/integrations"
                  onClick={() => setToolsOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A0A0A0] hover:bg-white/5 hover:text-white"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Manage connectors
                </Link>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#262626] bg-[#1A1A1A] px-3 py-2"
          >
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-label="Toggle brief tools and connectors"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white"
            >
              <Layers className="h-4 w-4" />
            </button>
            <Link
              href="/meetings/import"
              title="Attach transcript"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </Link>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask about this brief..."
              className="flex-1 bg-transparent text-sm text-white placeholder-[#707070] focus:outline-none"
            />
            <span className="hidden text-[11px] text-[#707070] sm:inline">Auto</span>
            <span className="inline-flex h-7 w-7 items-center justify-center text-[#707070]">
              <Mic className="h-3.5 w-3.5" />
            </span>
            <button
              type="submit"
              disabled={qaLoading || !prompt.trim()}
              aria-label="Ask about brief"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7045EA] text-white hover:bg-[#6237DC] disabled:opacity-40"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
