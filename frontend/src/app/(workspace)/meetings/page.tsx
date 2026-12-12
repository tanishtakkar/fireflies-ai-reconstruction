"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bot,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderPlus,
  Hash,
  Lock,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CreateMeetingDialog } from "@/components/meetings/CreateMeetingDialog";
import { EditMeetingDialog } from "@/components/meetings/EditMeetingDialog";
import {
  type ChannelOut,
  useAddMeetingToChannel,
  useChannels,
  useCreateChannel,
  useDeleteChannel,
  useRemoveMeetingFromChannel,
  useUpdateChannel,
} from "@/hooks/useCompare3Api";
import { useDeleteMeeting, useMeetingsList } from "@/hooks/useMeetingsApi";
import {
  formatDurationBadge,
  formatMeetingDate,
  formatMeetingTime,
  speakerBadgeClass,
  speakerInitials,
} from "@/lib/formatters";
import type { MeetingListItemOut } from "@/lib/types";

type NavView = "my" | "all" | "voice_agents" | "uploads" | "channel";
type OwnershipTab = "hosted" | "shared";

export default function MeetingsLibraryPage() {
  const [navView, setNavView] = useState<NavView>("all");
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [ownershipTab, setOwnershipTab] = useState<OwnershipTab>("hosted");
  const [channelSearch, setChannelSearch] = useState("");

  // Search & Filters (all preserved from Phase 5/6)
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [draftDateFrom, setDraftDateFrom] = useState<string>("");
  const [draftDateTo, setDraftDateTo] = useState<string>("");
  const [appliedDateFrom, setAppliedDateFrom] = useState<string>("");
  const [appliedDateTo, setAppliedDateTo] = useState<string>("");
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<
    "started_at_desc" | "started_at_asc" | "title_asc" | "duration_desc"
  >("started_at_desc");
  const [page, setPage] = useState(1);

  // Dialogs
  const [createMeetingOpen, setCreateMeetingOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingListItemOut | null>(null);
  const [deletingMeeting, setDeletingMeeting] = useState<MeetingListItemOut | null>(null);

  // Channel Modals (COMPARE3/Untitled5.png)
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [channelNameInput, setChannelNameInput] = useState("");
  const [channelPrivateInput, setChannelPrivateInput] = useState(false);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [renamingChannel, setRenamingChannel] = useState<ChannelOut | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [deletingChannel, setDeletingChannel] = useState<ChannelOut | null>(null);
  const [manageMembersOpen, setManageMembersOpen] = useState(false);

  const channelsQuery = useChannels(channelSearch);
  const createChannel = useCreateChannel();
  const updateChannel = useUpdateChannel();
  const deleteChannel = useDeleteChannel();
  const addMeetingToChannel = useAddMeetingToChannel();
  const removeMeetingFromChannel = useRemoveMeetingFromChannel();

  const allBaseline = useMeetingsList({ page: 1, page_size: 50 });
  const meetingsQuery = useMeetingsList({
    q: searchQuery.trim() || undefined,
    participant_id: selectedParticipantId || undefined,
    status: selectedStatus || undefined,
    date_from: appliedDateFrom || undefined,
    date_to: appliedDateTo || undefined,
    sort: sortBy,
    page,
    page_size: 10,
  });
  const deleteMeeting = useDeleteMeeting();

  const channels = channelsQuery.data?.items ?? [];
  const activeChannel =
    navView === "channel" ? channels.find((c) => c.id === selectedChannelId) ?? null : null;

  const participantOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of allBaseline.data?.items ?? []) {
      for (const p of m.participants ?? []) {
        map.set(p.id, p.display_name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [allBaseline.data]);

  const displayedMeetings = useMemo(() => {
    const raw = meetingsQuery.data?.items ?? [];
    let list = raw;

    if (navView === "uploads") {
      list = list.filter((m) => m.platform === "upload" || m.platform === "import");
    } else if (navView === "voice_agents") {
      list = list.filter((m) => m.platform === "voice_agent");
    } else if (navView === "channel" && activeChannel) {
      const idSet = new Set(activeChannel.meeting_ids ?? []);
      list = list.filter((m) => idSet.has(m.id));
    }

    if (ownershipTab === "shared") {
      // Single-user local demo workspace: show meetings with >1 participant as simulated shared view
      list = list.filter((m) => (m.participants ?? []).length > 1);
    }
    return list;
  }, [meetingsQuery.data?.items, navView, activeChannel, ownershipTab]);

  const handleApplyDateFilter = () => {
    if (draftDateFrom && draftDateTo && draftDateFrom > draftDateTo) {
      setDateRangeError("Start date cannot be after end date.");
      return;
    }
    setDateRangeError(null);
    setAppliedDateFrom(draftDateFrom);
    setAppliedDateTo(draftDateTo);
    setPage(1);
  };

  const handleClearDateFilter = () => {
    setDateRangeError(null);
    setDraftDateFrom("");
    setDraftDateTo("");
    setAppliedDateFrom("");
    setAppliedDateTo("");
    setPage(1);
  };

  const handleCreateChannelSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setChannelError(null);
    const cleaned = channelNameInput.trim();
    if (cleaned.length < 2) {
      setChannelError("Channel name must be at least 2 characters.");
      return;
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9 _\-]{0,79}$/.test(cleaned)) {
      setChannelError("Use only letters, numbers, spaces, hyphens, or underscores.");
      return;
    }
    try {
      const created = await createChannel.mutateAsync({
        name: cleaned,
        is_private: channelPrivateInput,
      });
      setChannelNameInput("");
      setChannelPrivateInput(false);
      setCreateChannelOpen(false);
      setNavView("channel");
      setSelectedChannelId(created.id);
    } catch (err) {
      setChannelError(err instanceof Error ? err.message : "Failed to create channel.");
    }
  };

  const handleRenameChannelSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!renamingChannel || renameInput.trim().length < 2) return;
    await updateChannel.mutateAsync({
      id: renamingChannel.id,
      payload: { name: renameInput.trim() },
    });
    setRenamingChannel(null);
    setRenameInput("");
  };

  const handleConfirmDeleteChannel = async () => {
    if (!deletingChannel) return;
    const id = deletingChannel.id;
    await deleteChannel.mutateAsync(id);
    if (selectedChannelId === id) {
      setSelectedChannelId(null);
      setNavView("all");
    }
    setDeletingChannel(null);
  };

  const totalCount = meetingsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / 10));
  const activeFilterCount =
    (selectedParticipantId ? 1 : 0) +
    (selectedStatus ? 1 : 0) +
    (appliedDateFrom || appliedDateTo ? 1 : 0);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0B0B0B] md:flex-row">
      {/* ================================================================= */}
      {/* LEFT MEETINGS SIDEBAR (COMPARE3/Untitled4.png)                    */}
      {/* ================================================================= */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[#1E1E22] bg-[#0E0E10] md:w-[232px] md:border-b-0 md:border-r">
        {/* Search Channels */}
        <div className="p-3">
          <div className="flex items-center gap-2 rounded-[9px] border border-[#222226] bg-[#141416] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#70707A]" />
            <input
              type="text"
              value={channelSearch}
              onChange={(e) => setChannelSearch(e.target.value)}
              placeholder="Search channels"
              aria-label="Search channels"
              className="w-full bg-transparent text-[12.5px] text-[#F2F2F2] placeholder-[#70707A] focus:outline-none"
            />
          </div>
        </div>

        {/* Primary Meeting Views */}
        <nav aria-label="Meetings views" className="space-y-0.5 px-2.5 text-[13px]">
          {(
            [
              { id: "my", label: "My Meetings", icon: <Hash className="h-3.5 w-3.5" /> },
              { id: "all", label: "All Meetings", icon: <Video className="h-3.5 w-3.5" /> },
              { id: "voice_agents", label: "Voice Agent Meetings", icon: <Bot className="h-3.5 w-3.5" /> },
              { id: "uploads", label: "Uploads", icon: <Upload className="h-3.5 w-3.5" />, badge: "NEW" },
            ] as const
          ).map((item) => {
            const active = navView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setNavView(item.id);
                  setSelectedChannelId(null);
                  setPage(1);
                }}
                className={`flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left transition-colors ${
                  active
                    ? "bg-[#1A1530] font-medium text-[#B89EFF]"
                    : "text-[#B4B4BE] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {"badge" in item && item.badge && (
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Independent Scrollable All Channels Section */}
        <div className="mt-4 flex min-h-0 flex-1 flex-col border-t border-[#1E1E22] px-2.5 pt-3 pb-3">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-[11.5px] font-medium text-[#7A7A84]">All channels</span>
            <button
              type="button"
              onClick={() => {
                setChannelError(null);
                setChannelNameInput("");
                setChannelPrivateInput(false);
                setCreateChannelOpen(true);
              }}
              aria-label="Create Channel"
              className="rounded p-0.5 text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {channels.length === 0 ? (
              <div className="flex flex-col items-center px-3 py-6 text-center">
                <Hash className="h-5 w-5 text-[#7045EA]/70" />
                <p className="mt-2 text-[11.5px] leading-relaxed text-[#7A7A84]">
                  Create channels to organize your conversations
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setChannelError(null);
                    setChannelNameInput("");
                    setChannelPrivateInput(false);
                    setCreateChannelOpen(true);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] border border-[#2A2A32] bg-[#16161A] px-3 py-1.5 text-[12px] font-medium text-[#E5E5EC] hover:border-[#3A3A44] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Channel</span>
                </button>
              </div>
            ) : (
              <div className="space-y-0.5">
                {channels.map((ch) => {
                  const isActive = navView === "channel" && selectedChannelId === ch.id;
                  return (
                    <div
                      key={ch.id}
                      className={`group flex items-center justify-between rounded-[8px] px-2 py-1.5 transition-colors ${
                        isActive
                          ? "bg-[#1A1530] text-white"
                          : "text-[#B4B4BE] hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setNavView("channel");
                          setSelectedChannelId(ch.id);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left text-[12.5px]"
                      >
                        {ch.is_private ? (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        ) : (
                          <Hash className="h-3.5 w-3.5 shrink-0 text-[#7A7A84]" />
                        )}
                        <span className="truncate">{ch.name}</span>
                        <span className="text-[10.5px] text-[#70707A]">{ch.meeting_count}</span>
                      </button>

                      <div className="hidden items-center gap-0.5 group-hover:flex">
                        <button
                          type="button"
                          aria-label={`Rename channel ${ch.name}`}
                          onClick={() => {
                            setRenamingChannel(ch);
                            setRenameInput(ch.name);
                          }}
                          className="rounded p-1 text-[#8E8E98] hover:bg-white/10 hover:text-white"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete channel ${ch.name}`}
                          onClick={() => setDeletingChannel(ch)}
                          className="rounded p-1 text-[#8E8E98] hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setChannelError(null);
                    setChannelNameInput("");
                    setChannelPrivateInput(false);
                    setCreateChannelOpen(true);
                  }}
                  className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#24242A] bg-[#141418] px-3 py-1.5 text-[12px] font-medium text-[#C8C8D0] hover:border-[#34343E] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Channel</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MAIN MEETINGS AREA (COMPARE3/Untitled4.png)                       */}
      {/* ================================================================= */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header Bar: Meetings, Hosted by me | Shared with me, Filters, Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1E22] px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[14.5px] font-semibold text-[#F2F2F2]">
              {activeChannel ? `# ${activeChannel.name}` : "Meetings"}
            </h1>

            <div className="inline-flex rounded-[9px] border border-[#24242A] bg-[#141416] p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setOwnershipTab("hosted")}
                className={`rounded-[7px] px-3 py-1 font-medium transition-colors ${
                  ownershipTab === "hosted"
                    ? "bg-[#25252C] text-white"
                    : "text-[#8E8E98] hover:text-white"
                }`}
              >
                Hosted by me
              </button>
              <button
                type="button"
                onClick={() => setOwnershipTab("shared")}
                className={`rounded-[7px] px-3 py-1 font-medium transition-colors ${
                  ownershipTab === "shared"
                    ? "bg-[#25252C] text-white"
                    : "text-[#8E8E98] hover:text-white"
                }`}
              >
                Shared with me
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                filtersOpen || activeFilterCount > 0
                  ? "border-[#7045EA]/60 bg-[#19142B] text-white"
                  : "border-[#24242A] bg-[#141416] text-[#C8C8D0] hover:border-[#34343C] hover:text-white"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-[9px] border border-[#24242A] bg-[#141416] px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-[#7A7A84]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search meetings..."
                aria-label="Search meetings"
                className="w-40 bg-transparent text-[12.5px] text-white placeholder-[#70707A] focus:outline-none sm:w-48"
              />
            </div>

            {activeChannel && (
              <button
                type="button"
                onClick={() => setManageMembersOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#2C2C34] bg-[#16161A] px-3 py-1.5 text-[12px] font-medium text-[#E5E5EC] hover:border-[#7045EA]/60"
              >
                <FolderPlus className="h-3.5 w-3.5 text-[#9B7EF5]" />
                <span>Manage Meetings</span>
              </button>
            )}

            <Link
              href="/meetings/import"
              className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#2A2A32] bg-[#141416] px-3 py-1.5 text-[12px] font-medium text-[#D4D4DC] hover:bg-white/[0.05] hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import</span>
            </Link>
            <button
              type="button"
              onClick={() => setCreateMeetingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#7045EA] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Meeting</span>
            </button>
          </div>
        </div>

        {/* Demo notice for Shared with me or private channels */}
        {(ownershipTab === "shared" || activeChannel?.is_private) && (
          <div className="border-b border-[#1E1E22] bg-[#121216] px-5 py-2 text-[11.5px] text-[#9A9AA4]">
            {ownershipTab === "shared"
              ? "Shared With Me is a single-user local demo filter (multi-participant meetings). Live multi-user ACLs are not enabled."
              : "Private channel visibility is a local demo flag (no multi-user RBAC enforcement)."}
          </div>
        )}

        {/* Expandable Advanced Filters Bar (Preserves Date Range, Participant, Status, Sort) */}
        {filtersOpen && (
          <div className="border-b border-[#1E1E22] bg-[#111114] px-5 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
              <select
                aria-label="Filter by participant"
                value={selectedParticipantId}
                onChange={(e) => {
                  setSelectedParticipantId(e.target.value);
                  setPage(1);
                }}
                className="rounded-[8px] border border-[#26262C] bg-[#16161A] px-2.5 py-1.5 text-white"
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
                className="rounded-[8px] border border-[#26262C] bg-[#16161A] px-2.5 py-1.5 text-white"
              >
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="scheduled">Scheduled</option>
                <option value="processing">Processing</option>
              </select>

              <select
                aria-label="Sort meetings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-[8px] border border-[#26262C] bg-[#16161A] px-2.5 py-1.5 text-white"
              >
                <option value="started_at_desc">Newest First</option>
                <option value="started_at_asc">Oldest First</option>
                <option value="title_asc">Title A–Z</option>
                <option value="duration_desc">Longest Duration</option>
              </select>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] text-[#8E8E98]" htmlFor="meetings-date-from">
                  From
                </label>
                <input
                  id="meetings-date-from"
                  type="date"
                  value={draftDateFrom}
                  onChange={(e) => setDraftDateFrom(e.target.value)}
                  className="rounded-[8px] border border-[#26262C] bg-[#16161A] px-2.5 py-1 text-white"
                />
                <label className="text-[11px] text-[#8E8E98]" htmlFor="meetings-date-to">
                  To
                </label>
                <input
                  id="meetings-date-to"
                  type="date"
                  value={draftDateTo}
                  onChange={(e) => setDraftDateTo(e.target.value)}
                  className="rounded-[8px] border border-[#26262C] bg-[#16161A] px-2.5 py-1 text-white"
                />
                <button
                  type="button"
                  onClick={handleApplyDateFilter}
                  className="rounded-[8px] bg-[#7045EA] px-3 py-1.5 font-medium text-white hover:bg-[#5F35D8]"
                >
                  Apply Dates
                </button>
                {(appliedDateFrom || appliedDateTo) && (
                  <button
                    type="button"
                    onClick={handleClearDateFilter}
                    className="rounded-[8px] border border-[#2A2A32] px-2.5 py-1.5 text-[#C8C8D0] hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            {dateRangeError && (
              <div className="text-[11.5px] text-rose-300">{dateRangeError}</div>
            )}
          </div>
        )}

        {/* Meetings List Table */}
        <div className="flex-1 px-5 py-4">
          {meetingsQuery.isLoading ? (
            <div className="py-16 text-center text-[13px] text-[#8E8E98]">
              Loading meetings from SQLite...
            </div>
          ) : displayedMeetings.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Video className="h-8 w-8 text-[#52525E]" />
              <h2 className="mt-3 text-[15px] font-medium text-[#F2F2F2]">
                {activeChannel
                  ? `No meetings in #${activeChannel.name} yet`
                  : "No meetings match this view"}
              </h2>
              <p className="mt-1 max-w-sm text-[12.5px] text-[#8E8E98]">
                {activeChannel
                  ? "Use Manage Meetings to assign persisted meetings to this channel."
                  : "Import a transcript or create a new meeting to see it here."}
              </p>
              <div className="mt-4 flex items-center gap-2">
                {activeChannel ? (
                  <button
                    type="button"
                    onClick={() => setManageMembersOpen(true)}
                    className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
                  >
                    Add Meetings to Channel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCreateMeetingOpen(true)}
                    className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
                  >
                    + New Meeting
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-[#222226] bg-[#121215]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#202024] text-[11px] font-medium uppercase tracking-wider text-[#7A7A84]">
                    <th className="px-4 py-3">Meeting</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D22]">
                  {displayedMeetings.map((m) => {
                    const participants = m.participants ?? [];
                    const primarySpeaker = participants[0]?.display_name ?? "Workspace";
                    return (
                      <tr key={m.id} className="transition-colors hover:bg-white/[0.03]">
                        <td className="px-4 py-3">
                          <Link
                            href={`/meetings/${m.id}`}
                            className="flex items-center gap-3 group"
                          >
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${speakerBadgeClass(primarySpeaker)}`}
                            >
                              {speakerInitials(primarySpeaker)}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate font-medium text-[#F2F2F2] group-hover:text-[#B89EFF]">
                                {m.title}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#7A7A84]">
                                <Users className="h-3 w-3" />
                                <span className="truncate">
                                  {participants.map((p) => p.display_name).join(", ") || "No participants"}
                                </span>
                                <span>· {m.segment_count} segments</span>
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-[#B4B4BE]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#70707A]" />
                            {formatMeetingDate(m.started_at)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#B4B4BE]">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#70707A]" />
                            {formatMeetingTime(m.started_at)} ·{" "}
                            <span className="rounded bg-[#1D1734] px-1.5 py-0.5 text-[10.5px] text-violet-200">
                              {formatDurationBadge(m.duration_ms)}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 capitalize text-[#9A9AA4]">{m.platform}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingMeeting(m)}
                              aria-label={`Edit ${m.title}`}
                              className="rounded-md p-1.5 text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingMeeting(m)}
                              aria-label={`Delete ${m.title}`}
                              className="rounded-md p-1.5 text-[#8E8E98] hover:bg-rose-500/15 hover:text-rose-300"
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
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-[12px] text-[#8E8E98]">
              <span>
                Page {page} of {totalPages} ({totalCount} persisted meetings)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#26262C] px-2.5 py-1 text-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#26262C] px-2.5 py-1 text-white disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Channel Modal (Exact Reference COMPARE3/Untitled5.png) */}
      <Modal
        open={createChannelOpen}
        onClose={() => setCreateChannelOpen(false)}
        title="Create Channel"
      >
        <form onSubmit={(e) => void handleCreateChannelSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="channel-name-input" className="block text-[12px] font-medium text-[#D4D4DC]">
              Channel Name
            </label>
            <input
              id="channel-name-input"
              type="text"
              required
              autoFocus
              value={channelNameInput}
              onChange={(e) => {
                setChannelNameInput(e.target.value);
                if (channelError) setChannelError(null);
              }}
              placeholder="e.g. marketing-team"
              className="mt-1.5 w-full rounded-[10px] border border-[#2A2A32] bg-[#0E0E10] px-3.5 py-2.5 text-[13px] text-white placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-[10px] border border-[#222228] bg-[#121216] px-3.5 py-2.5">
            <div>
              <div className="text-[12.5px] font-medium text-[#E5E5EC]">Make Private</div>
              <div className="text-[11px] text-[#7A7A84]">
                Local demo privacy flag (single-user workspace)
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={channelPrivateInput}
              aria-label="Make Private"
              onClick={() => setChannelPrivateInput((v) => !v)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                channelPrivateInput ? "bg-[#7045EA]" : "bg-[#2C2C34]"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                  channelPrivateInput ? "translate-x-[18px]" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {channelError && (
            <div
              role="alert"
              className="rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200"
            >
              {channelError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateChannelOpen(false)}
              className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!channelNameInput.trim() || createChannel.isPending}
              className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8] disabled:opacity-45"
            >
              {createChannel.isPending ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Rename Channel Modal */}
      <Modal
        open={Boolean(renamingChannel)}
        onClose={() => setRenamingChannel(null)}
        title={`Rename #${renamingChannel?.name ?? ""}`}
      >
        <form onSubmit={(e) => void handleRenameChannelSubmit(e)} className="space-y-4">
          <input
            type="text"
            required
            value={renameInput}
            onChange={(e) => setRenameInput(e.target.value)}
            className="w-full rounded-[10px] border border-[#2A2A32] bg-[#0E0E10] px-3.5 py-2 text-[13px] text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenamingChannel(null)}
              className="rounded-[9px] border border-[#2A2A32] px-3.5 py-1.5 text-[12.5px] text-[#D4D4DC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateChannel.isPending}
              className="rounded-[9px] bg-[#7045EA] px-4 py-1.5 text-[12.5px] font-medium text-white"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Channel Confirmation (Protects Meetings) */}
      <Modal
        open={Boolean(deletingChannel)}
        onClose={() => setDeletingChannel(null)}
        title={`Delete #${deletingChannel?.name ?? ""}?`}
        description="Deleting this channel removes the channel grouping only. All persisted meetings remain safely in your Meetings Library."
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeletingChannel(null)}
            className="rounded-[9px] border border-[#2A2A32] px-3.5 py-2 text-[12.5px] text-[#D4D4DC]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteChannel.isPending}
            onClick={() => void handleConfirmDeleteChannel()}
            className="rounded-[9px] bg-rose-600 px-4 py-2 text-[12.5px] font-medium text-white hover:bg-rose-500"
          >
            Delete Channel
          </button>
        </div>
      </Modal>

      {/* Manage Channel Meetings Modal */}
      <Modal
        open={manageMembersOpen && Boolean(activeChannel)}
        onClose={() => setManageMembersOpen(false)}
        title={`Meetings in #${activeChannel?.name ?? ""}`}
        description="Toggle persisted meetings to add or remove them from this channel."
      >
        <div className="max-h-72 space-y-1.5 overflow-y-auto">
          {(allBaseline.data?.items ?? []).map((m) => {
            const inChannel = (activeChannel?.meeting_ids ?? []).includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (!activeChannel) return;
                  if (inChannel) {
                    removeMeetingFromChannel.mutate({
                      channelId: activeChannel.id,
                      meetingId: m.id,
                    });
                  } else {
                    addMeetingToChannel.mutate({
                      channelId: activeChannel.id,
                      meetingId: m.id,
                    });
                  }
                }}
                className={`flex w-full items-center justify-between rounded-[9px] border px-3 py-2 text-left text-[12.5px] transition-colors ${
                  inChannel
                    ? "border-[#7045EA]/55 bg-[#19142B] text-white"
                    : "border-[#24242A] bg-[#141418] text-[#C8C8D0] hover:bg-white/[0.04]"
                }`}
              >
                <span className="truncate">{m.title}</span>
                {inChannel && <Check className="h-4 w-4 shrink-0 text-[#9B7EF5]" />}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setManageMembersOpen(false)}
            className="rounded-[9px] bg-[#7045EA] px-4 py-1.5 text-[12.5px] font-medium text-white"
          >
            Done
          </button>
        </div>
      </Modal>

      {/* Existing Meeting CRUD Dialogs */}
      <CreateMeetingDialog open={createMeetingOpen} onClose={() => setCreateMeetingOpen(false)} />
      {editingMeeting && (
        <EditMeetingDialog
          meeting={editingMeeting}
          onClose={() => setEditingMeeting(null)}
          onRefresh={() => void meetingsQuery.refetch()}
        />
      )}
      <Modal
        open={Boolean(deletingMeeting)}
        onClose={() => setDeletingMeeting(null)}
        title="Delete meeting?"
        description={`Permanently delete "${deletingMeeting?.title ?? ""}" and its transcript from SQLite.`}
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeletingMeeting(null)}
            className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[12.5px] text-[#D4D4DC]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!deletingMeeting) return;
              await deleteMeeting.mutateAsync(deletingMeeting.id);
              setDeletingMeeting(null);
            }}
            className="rounded-[9px] bg-rose-600 px-4 py-2 text-[12.5px] font-medium text-white hover:bg-rose-500"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
