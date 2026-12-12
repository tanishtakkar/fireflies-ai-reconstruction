"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useUpdateMeeting } from "@/hooks/useMeetingsApi";
import { ApiClientError } from "@/lib/api-client";
import type { MeetingListItemOut, MeetingStatus } from "@/lib/types";

interface EditMeetingDialogProps {
  meeting: MeetingListItemOut | null;
  onClose: () => void;
  onRefresh: () => void;
}

export function EditMeetingDialog({ meeting, onClose, onRefresh }: EditMeetingDialogProps) {
  const updateMeeting = useUpdateMeeting(meeting?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<MeetingStatus>("completed");
  const [topicsText, setTopicsText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isConflict, setIsConflict] = useState(false);

  useEffect(() => {
    if (!meeting) return;
    setTitle(meeting.title);
    setDescription(meeting.description ?? "");
    setStatus(meeting.status as MeetingStatus);
    setTopicsText((meeting.topics ?? []).map((t) => t.name).join(", "));
    setErrorMsg(null);
    setIsConflict(false);
  }, [meeting]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!meeting) return;
    setErrorMsg(null);
    setIsConflict(false);

    try {
      await updateMeeting.mutateAsync({
        expected_version: meeting.version,
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        topics: topicsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMsg(err.message);
        if (err.status === 409) setIsConflict(true);
      } else {
        setErrorMsg("Failed to update meeting.");
      }
    }
  };

  return (
    <Modal
      open={meeting !== null}
      onClose={onClose}
      title="Edit Meeting Metadata"
      description={meeting ? `Version ${meeting.version} · Optimistic concurrency protected` : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label htmlFor="edit-meeting-title" className="block font-medium text-[#D1D5DB]">
            Title
          </label>
          <input
            id="edit-meeting-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#2A2C38] bg-[#181920] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="edit-meeting-desc" className="block font-medium text-[#D1D5DB]">
            Description
          </label>
          <textarea
            id="edit-meeting-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#2A2C38] bg-[#181920] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="edit-meeting-status" className="block font-medium text-[#D1D5DB]">
              Status
            </label>
            <select
              id="edit-meeting-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as MeetingStatus)}
              className="mt-1 w-full rounded-lg border border-[#2A2C38] bg-[#181920] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="completed">Completed</option>
              <option value="scheduled">Scheduled</option>
              <option value="processing">Processing</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label htmlFor="edit-meeting-topics" className="block font-medium text-[#D1D5DB]">
              Topics
            </label>
            <input
              id="edit-meeting-topics"
              type="text"
              value={topicsText}
              onChange={(e) => setTopicsText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#2A2C38] bg-[#181920] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 text-rose-200">
            <p>{errorMsg}</p>
            {isConflict && (
              <button
                type="button"
                onClick={() => {
                  onRefresh();
                  onClose();
                }}
                className="mt-2 rounded bg-rose-500/20 px-2.5 py-1 font-semibold text-white hover:bg-rose-500/30"
              >
                Reload Latest Version
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#2C2F3D] px-4 py-2 text-[#D1D5DB] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateMeeting.isPending}
            className="rounded-lg bg-[#7C4DFF] px-4 py-2 font-semibold text-white hover:bg-[#6B3BF5] disabled:opacity-50"
          >
            {updateMeeting.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
