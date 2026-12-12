"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Download,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useDeleteMeeting, useUpdateMeeting } from "@/hooks/useMeetingsApi";
import { ApiClientError, exportsApi } from "@/lib/api-client";
import {
  formatDurationBadge,
  formatMeetingDate,
  formatMeetingTime,
} from "@/lib/formatters";
import type { MeetingDetailOut } from "@/lib/types";

interface MeetingDetailHeaderProps {
  meeting: MeetingDetailOut;
  onRefresh: () => void;
}

export function MeetingDetailHeader({ meeting, onRefresh }: MeetingDetailHeaderProps) {
  const router = useRouter();
  const updateMeeting = useUpdateMeeting(meeting.id);
  const deleteMeeting = useDeleteMeeting();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(meeting.title);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);

  const saveTitle = async () => {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleError("Title cannot be empty.");
      return;
    }
    setTitleError(null);
    try {
      await updateMeeting.mutateAsync({
        expected_version: meeting.version,
        title: trimmed,
      });
      setEditingTitle(false);
    } catch (err) {
      setTitleError(err instanceof ApiClientError ? err.message : "Failed to update title.");
    }
  };

  const handleExport = async (fmt: "md" | "txt" | "vtt" | "json") => {
    setExportOpen(false);
    setExportFeedback(null);
    try {
      const { filename } = await exportsApi.download(meeting.id, fmt);
      setExportFeedback({ type: "ok", msg: `Downloaded ${filename}` });
    } catch (err) {
      setExportFeedback({
        type: "err",
        msg: err instanceof ApiClientError ? err.message : "Export failed.",
      });
    }
  };

  const handleDelete = async () => {
    await deleteMeeting.mutateAsync(meeting.id);
    setDeleteOpen(false);
    router.push("/meetings");
  };

  return (
    <div className="shrink-0 border-b border-[#1E2028] bg-[#131419] px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <Link
              href="/meetings"
              aria-label="Back to Meetings Library"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#262834] bg-[#181920] text-[#9CA3AF] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>

            {editingTitle ? (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void saveTitle();
                    if (e.key === "Escape") {
                      setEditingTitle(false);
                      setTitleDraft(meeting.title);
                    }
                  }}
                  autoFocus
                  className="min-w-0 flex-1 rounded-lg border border-violet-500 bg-[#181922] px-2.5 py-1 text-sm font-semibold text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void saveTitle()}
                  disabled={updateMeeting.isPending}
                  aria-label="Save title"
                  className="rounded-lg bg-[#7C4DFF] p-1.5 text-white hover:bg-[#6B3BF5]"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTitle(false);
                    setTitleDraft(meeting.title);
                    setTitleError(null);
                  }}
                  aria-label="Cancel title edit"
                  className="rounded-lg border border-[#2A2C38] p-1.5 text-[#9CA3AF] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate text-base font-semibold text-white sm:text-lg">
                  {meeting.title}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(meeting.title);
                    setEditingTitle(true);
                  }}
                  title="Edit meeting title"
                  aria-label="Edit meeting title"
                  className="rounded p-1 text-[#7F8496] hover:bg-white/5 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 pl-9 text-[11px] text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#6B7280]" />
              {formatMeetingDate(meeting.started_at)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#6B7280]" />
              {formatMeetingTime(meeting.started_at)} · {formatDurationBadge(meeting.duration_ms)}
            </span>
            <span className="rounded bg-white/5 px-1.5 py-0.5 capitalize text-[#D1D5DB]">
              {meeting.platform.replace("_", " ")}
            </span>
            {!meeting.has_source_timestamps && (
              <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                No source timestamps
              </span>
            )}
          </div>
        </div>

        {/* Right Actions: Export & Delete */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((v) => !v)}
              aria-expanded={exportOpen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2C38] bg-[#181922] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/5"
            >
              <Download className="h-3.5 w-3.5 text-violet-400" />
              Export
            </button>

            {exportOpen && (
              <div className="absolute right-0 top-9 z-50 w-48 rounded-xl border border-[#282B38] bg-[#15161E] p-1.5 text-xs shadow-2xl">
                {[
                  { fmt: "md" as const, label: "Markdown (.md)" },
                  { fmt: "txt" as const, label: "Plain Text (.txt)" },
                  { fmt: "vtt" as const, label: "WebVTT (.vtt)" },
                  { fmt: "json" as const, label: "Structured JSON (.json)" },
                ].map((opt) => (
                  <button
                    key={opt.fmt}
                    type="button"
                    onClick={() => void handleExport(opt.fmt)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[#E5E7EB] hover:bg-white/5 hover:text-white"
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete meeting"
            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {titleError && (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200">
          <span>{titleError}</span>
          <button
            type="button"
            onClick={() => {
              onRefresh();
              setTitleError(null);
              setEditingTitle(false);
            }}
            className="underline hover:text-white"
          >
            Reload latest
          </button>
        </div>
      )}

      {exportFeedback && (
        <div
          className={`mt-2 flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs ${
            exportFeedback.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{exportFeedback.msg}</span>
          <button
            type="button"
            onClick={() => setExportFeedback(null)}
            className="ml-2 text-current opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Meeting?"
        description="Permanently deletes this meeting, transcript segments, summary, tasks, and FTS5 index entries."
      >
        <p className="text-xs text-[#D1D5DB]">
          Confirm deletion of <strong className="text-white">{meeting.title}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDeleteOpen(false)}
            className="rounded-lg border border-[#2C2F3D] px-4 py-2 text-[#D1D5DB] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteMeeting.isPending}
            onClick={() => void handleDelete()}
            className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500"
          >
            {deleteMeeting.isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
