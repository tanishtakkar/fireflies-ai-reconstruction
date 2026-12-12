"use client";

import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  useCreateSchedulerLink,
  useDeleteSchedulerLink,
  useSchedulerLinks,
  useUpdateSchedulerLink,
} from "@/hooks/useDashboardApi";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

export default function SchedulerPage() {
  const { state } = useWorkspace();
  const linksQuery = useSchedulerLinks();
  const createLink = useCreateSchedulerLink();
  const updateLink = useUpdateSchedulerLink();
  const deleteLink = useDeleteSchedulerLink();

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(30);
  const [windowText, setWindowText] = useState("Mon–Fri, 9:00 AM – 5:00 PM");
  const [timezone, setTimezone] = useState("UTC");
  const [description, setDescription] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState("Wed · 1:00 PM");

  const links = linksQuery.data?.items ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createLink.mutateAsync({
      title: title.trim(),
      duration_minutes: duration,
      availability_window: windowText.trim(),
      timezone,
      auto_join_fred: true,
      is_active: true,
      description: description.trim(),
    });
    setTitle("");
    setDescription("");
    setCreateOpen(false);
  };

  return (
    <div className="h-full overflow-y-auto bg-[#111111] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Reference Hero (screenshot-133323 / 134008) */}
        <section className="flex flex-col items-center rounded-2xl border border-[#252525] bg-gradient-to-b from-[#171625] to-[#13141A] px-6 py-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#2B2D3C] bg-[#181924] px-3.5 py-1 text-xs text-[#D4D4D4]">
            <Calendar className="h-3.5 w-3.5 text-violet-400" />
            {state.session?.userEmail ?? "alex.morgan@demo.fireflies.local"}
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
            Claim Your Booking Link
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#A0A0A0]">
            It&apos;s free and only takes a minute to set up. Create booking links with Fred
            Notetaker auto-enabled (local demo persistence).
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#6237DC]"
            >
              <Plus className="h-4 w-4" />
              New Booking Link
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-[11px] text-[#707070]">
            Local demo scheduler — no external Google/Microsoft calendar writes are performed.
          </p>

          {/* Interactive Mini Calendar Slot Preview (screenshot-133323) */}
          <div className="mt-6 w-full max-w-sm rounded-xl border border-[#262626] bg-[#141414] p-4">
            <div className="grid grid-cols-3 gap-2 text-[11px] font-medium text-[#A0A0A0]">
              {(["Tue", "Wed", "Thu"] as const).map((day) => (
                <div key={day} className="space-y-1.5">
                  <div>{day}</div>
                  {["10:00 AM", "1:00 PM", "3:30 PM"].map((time) => {
                    const key = `${day} · ${time}`;
                    const active = selectedSlot === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedSlot(key)}
                        className={`w-full rounded-md py-1.5 text-[11px] transition-colors ${
                          active
                            ? "border border-violet-500/60 bg-violet-500/20 font-semibold text-violet-200"
                            : "bg-[#1E1E1E] text-[#A0A0A0] hover:bg-[#232634] hover:text-white"
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#D4D4D4]">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span>
                Fred suggests <strong className="text-violet-300">{selectedSlot}</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Persisted Booking Links List */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Your Booking Links ({links.length})
            </h2>
            <span className="text-xs text-[#A0A0A0]">Persisted in SQLite</span>
          </div>

          {linksQuery.isLoading ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-36 animate-pulse rounded-xl border border-[#252525] bg-[#161616]" />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {links.map((link) => {
                const bookingUrl = `https://fireflies.local/book/${link.slug}`;
                return (
                  <div
                    key={link.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#252525] bg-[#161616] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-white">{link.title}</h3>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#A0A0A0]">
                            <Clock className="h-3.5 w-3.5 text-violet-400" />
                            <span>{link.duration_minutes} min</span>
                            <span>·</span>
                            <span>{link.timezone}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateLink.mutate({
                              id: link.id,
                              payload: { is_active: !link.is_active },
                            })
                          }
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            link.is_active
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-white/5 text-[#707070]"
                          }`}
                        >
                          {link.is_active ? "Active" : "Paused"}
                        </button>
                      </div>

                      {link.description && (
                        <p className="mt-2.5 text-xs leading-relaxed text-[#A0A0A0]">
                          {link.description}
                        </p>
                      )}

                      <div className="mt-3 rounded-lg bg-[#1B1B1B] px-3 py-2 text-[11px] text-[#B5B5B5]">
                        <div>Availability: {link.availability_window}</div>
                        <div className="mt-1 flex items-center justify-between">
                          <span>Auto-join Fred Notetaker</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateLink.mutate({
                                id: link.id,
                                payload: { auto_join_fred: !link.auto_join_fred },
                              })
                            }
                            className={`text-[11px] font-semibold ${
                              link.auto_join_fred ? "text-violet-300" : "text-[#707070]"
                            }`}
                          >
                            {link.auto_join_fred ? "Enabled" : "Disabled"}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#252525] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard) {
                            void navigator.clipboard.writeText(bookingUrl);
                          }
                          setCopiedSlug(link.slug);
                          window.setTimeout(() => setCopiedSlug(null), 1800);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200"
                      >
                        {copiedSlug === link.slug ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Copied demo link
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            /{link.slug}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteLink.mutate(link.id)}
                        aria-label={`Delete ${link.title}`}
                        className="rounded-lg p-1.5 text-[#707070] hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Create Booking Link Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Booking Link"
        description="Persists to SQLite scheduler_links table."
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Event Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 30-Min Architecture Review"
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#D4D4D4]">Duration (mins)</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#D4D4D4]">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
                <option value="Asia/Kolkata">Asia/Kolkata</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Availability Window</label>
            <input
              type="text"
              value={windowText}
              onChange={(e) => setWindowText(e.target.value)}
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional agenda or notes..."
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createLink.isPending}
              className="rounded-lg bg-[#7045EA] px-4 py-2 font-semibold text-white hover:bg-[#6237DC]"
            >
              {createLink.isPending ? "Creating..." : "Create Link"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
