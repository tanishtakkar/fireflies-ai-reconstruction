"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hash,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CreateMeetingDialog } from "@/components/meetings/CreateMeetingDialog";
import { EditMeetingDialog } from "@/components/meetings/EditMeetingDialog";
import { useDeleteMeeting, useMeetingsList } from "@/hooks/useMeetingsApi";
import {
  formatDurationBadge,
  formatMeetingDate,
  formatMeetingTime,
  speakerBadgeClass,
  speakerInitials,
} from "@/lib/formatters";
import type { MeetingListItemOut } from "@/lib/types";

type ChannelView = "all" | "my" | "shared" | "voice_agents" | "uploads";

/**
 * Channel-oriented Meetings Library (inspired by h_SCB... in 2026 Dark Workspace Theme).
 * Powered directly by FastAPI GET /api/v1/meetings, POST, PATCH, and DELETE.
 */
export default function MeetingsLibraryPage() {
  const [channelView, setChannelView] = useState<ChannelView>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [sortBy, setSortBy] = useState<
    "started_at_desc" | "started_at_asc" | "title_asc" | "duration_desc"
  >("started_at_desc");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingListItemOut | null>(null);
  const [deletingMeeting, setDeletingMeeting] = useState<MeetingListItemOut | null>(null);

  // Fetch baseline list to populate dynamic channel topics & participant filter options
  const allBaseline = useMeetingsList({ page: 1, page_size: 50 });

  const meetingsQuery = useMeetingsList({
    q: searchQuery.trim() || undefined,
    topic: selectedTopic || undefined,
    participant_id: selectedParticipantId || undefined,
    status: selectedStatus || undefined,
    sort: sortBy,
    page,
    page_size: 10,
  });

  const deleteMeeting = useDeleteMeeting();

  const { topicChannels, participantOptions } = useMemo(() => {
    const topicMap = new Map<string, { name: string; slug: string }>();
    const partMap = new Map<string, { id: string; name: string }>();
    for (const m of allBaseline.data?.items ?? []) {
      for (const t of m.topics ?? []) {
        topicMap.set(t.slug, { name: t.name, slug: t.slug });
      }
      for (const p of m.participants ?? []) {
        partMap.set(p.id, { id: p.id, name: p.display_name });
      }
    }
    return {
      topicChannels: Array.from(topicMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
      participantOptions: Array.from(partMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    };
  }, [allBaseline.data]);

  const handleConfirmDelete = async () => {
    if (!deletingMeeting) return;
    await deleteMeeting.mutateAsync(deletingMeeting.id);
    setDeletingMeeting(null);
  };

  const rawItems = meetingsQuery.data?.items ?? [];
  const items =
    channelView === "shared" || channelView === "voice_agents"
      ? []
      : channelView === "uploads"
        ? rawItems.filter((m) => m.platform === "upload" || m.platform === "manual")
        : rawItems;
  const total =
    channelView === "shared" || channelView === "voice_agents"
      ? 0
      : channelView === "uploads"
        ? items.length
        : (meetingsQuery.data?.total ?? 0);
  const totalPages = meetingsQuery.data?.total_pages ?? 1;

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* Left Channel & Topic Filter Rail (h_SCB... dark-themed) */}
      <aside className="w-full shrink-0 border-b border-[#222222] bg-[#121212] p-4 lg:w-[215px] lg:border-b-0 lg:border-r">
        <div className="text-xs font-semibold tracking-wide text-white">Notebook</div>

        <div className="mt-3 space-y-0.5 text-xs">
          {[
            { id: "all" as const, label: "All Meetings", badge: null },
            { id: "my" as const, label: "My Meetings", badge: null },
            { id: "voice_agents" as const, label: "Voice Agent Meetings", badge: null },
            { id: "uploads" as const, label: "Uploads", badge: "NEW" },
            { id: "shared" as const, label: "Shared With Me", badge: null },
          ].map((ch) => {
            const active = channelView === ch.id && !selectedTopic;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setChannelView(ch.id);
                  setSelectedTopic("");
                  setPage(1);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                  active
                    ? "bg-[#7045EA] font-semibold text-white"
                    : "text-[#B5B5B5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {ch.id === "voice_agents" ? (
                    <Bot className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  ) : ch.id === "uploads" ? (
                    <Upload className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  ) : (
                    <Hash className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  )}
                  <span className="truncate">{ch.label}</span>
                </span>
                {ch.badge && (
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                    {ch.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Ask Fred / Voice Agents shortcuts (screenshots 133855 / 133907) */}
        <div className="mt-4 space-y-1.5 border-t border-[#222222] pt-3 text-[11px]">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-2 font-medium text-violet-200 hover:bg-violet-500/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            Ask Fred on Meetings
          </Link>
          <Link
            href="/voice-agents"
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A0A0A0] hover:bg-white/5 hover:text-white"
          >
            <Bot className="h-3.5 w-3.5" />
            Configure Voice Agents
          </Link>
        </div>

        {/* Dynamic Topic Channels from SQLite */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
            <span>Channels</span>
            {selectedTopic && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTopic("");
                  setPage(1);
                }}
                className="text-violet-400 hover:text-violet-300"
              >
                Clear
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1 lg:flex-col">
            {topicChannels.map((topic) => {
              const active = selectedTopic === topic.slug;
              return (
                <button
                  key={topic.slug}
                  type="button"
                  onClick={() => {
                    setChannelView("all");
                    setSelectedTopic(active ? "" : topic.slug);
                    setPage(1);
                  }}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    active
                      ? "bg-violet-500/20 font-semibold text-violet-200"
                      : "text-[#A0A0A0] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Hash className="h-3 w-3 shrink-0 text-[#707070]" />
                  <span className="truncate">{topic.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Meetings Table Section */}
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-white">
              {selectedTopic
                ? `# ${selectedTopic}`
                : channelView === "shared"
                  ? "Shared With Me"
                  : channelView === "my"
                    ? "My Meetings"
                    : "All Meetings"}
            </h1>
            <p className="text-xs text-[#808080]">
              {total} persisted meeting{total === 1 ? "" : "s"} in SQLite
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/meetings/import"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B2B2B] bg-[#161616] px-3 py-2 text-xs font-medium text-[#E5E7EB] hover:bg-white/5"
            >
              <Upload className="h-3.5 w-3.5 text-violet-400" />
              Import Transcript
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6237DC]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Meeting
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-[#262626] bg-[#161616] px-3 py-2">
            <Search className="h-3.5 w-3.5 text-[#808080]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search meetings or conversations..."
              className="w-full bg-transparent text-xs text-white placeholder-[#707070] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by participant"
            value={selectedParticipantId}
            onChange={(e) => {
              setSelectedParticipantId(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#262626] bg-[#161616] px-2.5 py-2 text-xs text-[#D4D4D4] focus:border-violet-500 focus:outline-none"
          >
            <option value="">All Participants</option>
            {participantOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#262626] bg-[#161616] px-2.5 py-2 text-xs text-[#D4D4D4] focus:border-violet-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>

          <select
            aria-label="Sort meetings"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-[#262626] bg-[#161616] px-2.5 py-2 text-xs text-[#D4D4D4] focus:border-violet-500 focus:outline-none"
          >
            <option value="started_at_desc">Newest First</option>
            <option value="started_at_asc">Oldest First</option>
            <option value="title_asc">Title (A–Z)</option>
            <option value="duration_desc">Longest Duration</option>
          </select>
        </div>

        {/* Shared With Me Explicit Non-Collaborative Placeholder */}
        {channelView === "shared" ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#2B2B2B] bg-[#141414] p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[#707070]" />
            <h2 className="mt-3 text-sm font-semibold text-white">
              Shared With Me (Single-Workspace Demo)
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-[#A0A0A0]">
              This demonstration runs a single shared workspace without multi-user sharing ACLs.
              Switch to <strong className="text-white">All Meetings</strong> to view every persisted
              meeting.
            </p>
          </div>
        ) : meetingsQuery.isLoading ? (
          /* Loading Skeleton */
          <div className="mt-5 space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl border border-[#1E2029] bg-[#161616]"
              />
            ))}
          </div>
        ) : meetingsQuery.isError ? (
          /* Error State */
          <div className="mt-6 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-xs text-rose-200">
            <p className="font-semibold">Unable to load meetings from FastAPI backend.</p>
            <p className="mt-1 text-rose-300/80">{meetingsQuery.error.message}</p>
            <button
              type="button"
              onClick={() => void meetingsQuery.refetch()}
              className="mt-3 rounded-lg bg-rose-500/20 px-4 py-1.5 font-semibold text-white hover:bg-rose-500/30"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          /* Empty / No Results State */
          <div className="mt-8 rounded-2xl border border-dashed border-[#2B2B2B] bg-[#141414] p-10 text-center">
            <Video className="mx-auto h-8 w-8 text-violet-400" />
            <h2 className="mt-3 text-sm font-semibold text-white">
              {searchQuery || selectedTopic || selectedParticipantId || selectedStatus
                ? "No meetings match your filters"
                : "No meetings yet"}
            </h2>
            <p className="mt-1 text-xs text-[#A0A0A0]">
              Create a new meeting or import a TXT, VTT, or JSON transcript to get started.
            </p>
          </div>
        ) : (
          /* Compact Fireflies Meetings Table */
          <div className="mt-4 overflow-x-auto rounded-xl border border-[#222222] bg-[#141414]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-[#222222] text-[11px] font-medium text-[#808080]">
                <tr>
                  <th className="px-4 py-3">Meeting</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Time &amp; Duration</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D1F28]">
                {items.map((m) => {
                  const host = m.participants?.[0];
                  return (
                    <tr
                      key={m.id}
                      className="group transition-colors hover:bg-[#1B1B1B]"
                    >
                      <td className="px-4 py-3">
                        <Link href={`/meetings/${m.id}`} className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${speakerBadgeClass(
                              host?.display_name ?? m.title,
                            )}`}
                          >
                            {speakerInitials(host?.display_name ?? m.title)}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-white group-hover:text-violet-300">
                              {m.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#808080]">
                              <span>{host?.display_name ?? "Workspace Host"}</span>
                              {m.participant_count > 1 && (
                                <span>+{m.participant_count - 1}</span>
                              )}
                              <span>·</span>
                              <span>{m.segment_count} segments</span>
                              {m.open_task_count > 0 && (
                                <span className="rounded bg-violet-500/15 px-1.5 py-0.2 text-[10px] text-violet-300">
                                  {m.open_task_count} open task{m.open_task_count === 1 ? "" : "s"}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[#D4D4D4]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#707070]" />
                          {formatMeetingDate(m.started_at)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2 text-[#D4D4D4]">
                          <Clock className="h-3.5 w-3.5 text-[#707070]" />
                          <span>{formatMeetingTime(m.started_at)}</span>
                          <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[10.5px] font-medium text-violet-300">
                            {formatDurationBadge(m.duration_ms)}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded-md border border-[#272936] bg-[#1A1B23] px-2 py-0.5 text-[10.5px] capitalize text-[#A0A0A0]">
                          {m.platform.replace("_", " ")}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingMeeting(m)}
                            title="Edit meeting metadata"
                            aria-label={`Edit ${m.title}`}
                            className="rounded-lg p-1.5 text-[#A0A0A0] hover:bg-white/10 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMeeting(m)}
                            title="Delete meeting"
                            aria-label={`Delete ${m.title}`}
                            className="rounded-lg p-1.5 text-[#A0A0A0] hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {channelView !== "shared" && totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-xs text-[#A0A0A0]">
            <span>
              Page {page} of {totalPages} ({total} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#262626] px-2.5 py-1.5 hover:bg-white/5 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#262626] px-2.5 py-1.5 hover:bg-white/5 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <CreateMeetingDialog open={createOpen} onClose={() => setCreateOpen(false)} />

      <EditMeetingDialog
        meeting={editingMeeting}
        onClose={() => setEditingMeeting(null)}
        onRefresh={() => void meetingsQuery.refetch()}
      />

      <Modal
        open={deletingMeeting !== null}
        onClose={() => setDeletingMeeting(null)}
        title="Delete Meeting?"
        description="This permanently removes the meeting, its transcript segments, summary, action items, and search index entries."
      >
        <p className="text-xs text-[#D4D4D4]">
          Delete <strong className="text-white">{deletingMeeting?.title}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDeletingMeeting(null)}
            className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteMeeting.isPending}
            onClick={() => void handleConfirmDelete()}
            className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {deleteMeeting.isPending ? "Deleting..." : "Delete Permanently"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
