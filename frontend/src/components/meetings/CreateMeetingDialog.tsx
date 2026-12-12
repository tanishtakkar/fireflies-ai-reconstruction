"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useCreateMeeting } from "@/hooks/useMeetingsApi";
import { ApiClientError } from "@/lib/api-client";
import type { MeetingPlatform } from "@/lib/types";

interface CreateMeetingDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateMeetingDialog({ open, onClose }: CreateMeetingDialogProps) {
  const router = useRouter();
  const { completeOnboardingReward } = useWorkspace();
  const createMeeting = useCreateMeeting();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState<MeetingPlatform>("google_meet");
  const [durationMins, setDurationMins] = useState("30");
  const [participantsText, setParticipantsText] = useState("Elena Rostova, Marcus Vance");
  const [topicsText, setTopicsText] = useState("Product, Engineering");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    if (!title.trim()) {
      setErrorMsg("Meeting title is required.");
      return;
    }

    const participants = participantsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((display_name, idx) => ({
        display_name,
        role: idx === 0 ? "host" : "attendee",
      }));

    const topics = topicsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const created = await createMeeting.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        status: "completed",
        platform,
        duration_ms: Math.max(0, Number(durationMins || 0)) * 60_000,
        language: "en",
        participants,
        topics,
      });
      completeOnboardingReward("first_meeting", {
        status: "completed",
        detail: `Created meeting: ${created.title}`,
      });
      setTitle("");
      setDescription("");
      onClose();
      router.push(`/meetings/${created.id}`);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to create meeting.");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create New Meeting"
      description="Persists directly to SQLite via POST /api/v1/meetings."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label htmlFor="new-meeting-title" className="block font-medium text-[#D4D4D4]">
            Meeting Title *
          </label>
          <input
            id="new-meeting-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Q1 Architecture Sync"
            className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-sm text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="new-meeting-desc" className="block font-medium text-[#D4D4D4]">
            Description
          </label>
          <textarea
            id="new-meeting-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional meeting agenda or context"
            className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="new-meeting-platform" className="block font-medium text-[#D4D4D4]">
              Platform
            </label>
            <select
              id="new-meeting-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as MeetingPlatform)}
              className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="google_meet">Google Meet</option>
              <option value="zoom">Zoom</option>
              <option value="ms_teams">Microsoft Teams</option>
              <option value="manual">Manual</option>
              <option value="upload">Upload</option>
            </select>
          </div>
          <div>
            <label htmlFor="new-meeting-duration" className="block font-medium text-[#D4D4D4]">
              Duration (mins)
            </label>
            <input
              id="new-meeting-duration"
              type="number"
              min={0}
              value={durationMins}
              onChange={(e) => setDurationMins(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="new-meeting-participants" className="block font-medium text-[#D4D4D4]">
            Participants (comma-separated)
          </label>
          <input
            id="new-meeting-participants"
            type="text"
            value={participantsText}
            onChange={(e) => setParticipantsText(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="new-meeting-topics" className="block font-medium text-[#D4D4D4]">
            Topics (comma-separated)
          </label>
          <input
            id="new-meeting-topics"
            type="text"
            value={topicsText}
            onChange={(e) => setTopicsText(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#2B2B2B] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createMeeting.isPending}
            className="rounded-lg bg-[#7045EA] px-4 py-2 font-semibold text-white hover:bg-[#6237DC] disabled:opacity-50"
          >
            {createMeeting.isPending ? "Creating..." : "Create Meeting"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
