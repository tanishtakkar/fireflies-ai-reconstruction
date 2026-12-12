"use client";

import { useState, type FormEvent } from "react";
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
import { useBackendSettings, useUpdateBackendSettings } from "@/hooks/useMeetingsApi";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

const SCHEDULER_ONBOARDED_KEY = "compare3_scheduler_onboarded";

export default function SchedulerPage() {
  const { state } = useWorkspace();
  const linksQuery = useSchedulerLinks();
  const backendSettings = useBackendSettings();
  const updateSettings = useUpdateBackendSettings();
  const createLink = useCreateSchedulerLink();
  const updateLink = useUpdateSchedulerLink();
  const deleteLink = useDeleteSchedulerLink();

  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [showManagementOverride, setShowManagementOverride] = useState(false);

  // Booking link form fields
  const [slugInput, setSlugInput] = useState("intro-call");
  const [displayName, setDisplayName] = useState(state.session?.userName ?? "Alex Morgan");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(30);
  const [windowText, setWindowText] = useState("Mon–Fri, 9:00 AM – 5:00 PM");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState("Wed · 1:00 PM");

  const links = linksQuery.data?.items ?? [];
  const existingSlugs = new Set(links.map((l) => l.slug.toLowerCase()));
  const prefs = backendSettings.data?.meeting_prefs ?? {};
  const hasUserCreatedLink = links.some((l) => l.slug !== "30-min-product-sync");
  const isOnboarded =
    prefs[SCHEDULER_ONBOARDED_KEY] === true || hasUserCreatedLink || showManagementOverride;

  const markSchedulerOnboarded = () => {
    const current = backendSettings.data;
    if (!current || current.meeting_prefs?.[SCHEDULER_ONBOARDED_KEY] === true) return;
    updateSettings.mutate({
      expected_version: current.version,
      meeting_prefs: {
        ...current.meeting_prefs,
        [SCHEDULER_ONBOARDED_KEY]: true,
      },
    });
  };

  const handleWizardNext = () => {
    setFormError(null);
    const cleanedSlug = slugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    if (cleanedSlug.length < 2) {
      setFormError("Booking URL slug must be at least 2 characters.");
      return;
    }
    if (existingSlugs.has(cleanedSlug)) {
      setFormError(`Booking URL "/${cleanedSlug}" is already taken. Choose another slug.`);
      return;
    }
    if (!title.trim() || title.trim().length < 2) {
      setFormError("Meeting title must be at least 2 characters.");
      return;
    }
    setSlugInput(cleanedSlug);
    setWizardStep(2);
  };

  const handleWizardConfirm = async () => {
    setFormError(null);
    try {
      await createLink.mutateAsync({
        title: title.trim(),
        slug: slugInput.trim(),
        duration_minutes: duration,
        availability_window: windowText.trim(),
        timezone,
        auto_join_fred: true,
        is_active: true,
        description:
          description.trim() ||
          `Hosted by ${displayName.trim() || "Workspace"} · Local demo booking link.`,
      });
      markSchedulerOnboarded();
      setWizardOpen(false);
      setWizardStep(1);
      setTitle("");
      setDescription("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save booking link.");
    }
  };

  const handleQuickCreate = async (e: FormEvent) => {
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
    markSchedulerOnboarded();
    setTitle("");
    setDescription("");
    setCreateOpen(false);
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0B0B0B] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {!isOnboarded ? (
          /* ============================================================= */
          /* FIRST-TIME SCHEDULER ONBOARDING (COMPARE3/Untitled3.png)      */
          /* ============================================================= */
          <section className="flex flex-col items-center py-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#26262E] bg-[#141418] px-3.5 py-1.5 text-[12px] text-[#D4D4DC]">
              <Calendar className="h-3.5 w-3.5 text-[#9B7EF5]" />
              <span>{state.session?.userEmail ?? "alex.morgan@demo.fireflies.local"}</span>
            </span>

            <h1 className="mt-5 text-[28px] font-semibold tracking-[-0.02em] text-[#F2F2F2]">
              Claim Your Booking Link
            </h1>
            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-[#9A9AA4]">
              It&apos;s free and only takes a minute to set up. Configure your availability and claim
              a booking link to get started.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setWizardStep(1);
                  setTitle("30-Min Intro Call");
                  setSlugInput("intro-call");
                  setWizardOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#7045EA] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-lg transition-colors hover:bg-[#5F35D8]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#282830] bg-[#141418] px-4 py-2.5 text-[13px] text-[#D4D4DC] hover:border-[#383844] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Booking Link</span>
              </button>
            </div>

            <p className="mt-5 text-[12px] text-[#8E8E98]">
              Read only, Fireflies asks before it writes anything.
            </p>
            <p className="mt-1 text-[11px] text-[#666670]">
              Demo policy — no external Google or Microsoft Calendar OAuth is read or modified.
            </p>

            {/* Availability Preview Card matching COMPARE3/Untitled3.png */}
            <div className="mt-7 w-full max-w-[340px] rounded-[14px] border border-[#222228] bg-[#141416] p-4">
              <div className="grid grid-cols-3 gap-2 text-[11px] text-[#8E8E98]">
                {(["Tue", "Wed", "Thu"] as const).map((day) => (
                  <div key={day} className="space-y-1.5">
                    <div className="font-medium text-[#B4B4BE]">{day}</div>
                    {["10:00 AM", "1:00 PM", "3:30 PM"].map((slot) => {
                      const key = `${day} · ${slot}`;
                      const active = selectedSlot === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedSlot(key)}
                          className={`w-full rounded-[7px] border py-1.5 text-[10.5px] transition-colors ${
                            active
                              ? "border-[#7045EA]/60 bg-[#231B3D] font-medium text-violet-200"
                              : "border-[#222228] bg-[#1A1A1E] text-[#7A7A84] hover:text-white"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11.5px] text-[#B4B4BE]">
                <Sparkles className="h-3.5 w-3.5 text-[#9B7EF5]" />
                <span>
                  Fred suggests <strong className="text-violet-300">{selectedSlot}</strong>
                </span>
              </div>
            </div>

            {links.length > 0 && (
              <button
                type="button"
                onClick={() => setShowManagementOverride(true)}
                className="mt-6 text-[12px] text-[#8E8E98] underline-offset-2 hover:text-white hover:underline"
              >
                View {links.length} existing workspace booking link{links.length === 1 ? "" : "s"}
              </button>
            )}
          </section>
        ) : (
          /* ============================================================= */
          /* RETURNING USER BOOKING LINKS MANAGEMENT VIEW                  */
          /* ============================================================= */
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222226] pb-4">
              <div>
                <h1 className="text-[18px] font-semibold text-[#F2F2F2]">Scheduler Booking Links</h1>
                <p className="mt-0.5 text-[12px] text-[#8E8E98]">
                  Persisted in SQLite · Read-only local demo policy (no external calendar writes).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Booking Link</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="flex flex-col justify-between rounded-[14px] border border-[#222228] bg-[#141416] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-[14.5px] font-semibold text-white">{link.title}</h2>
                        <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[#8E8E98]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {link.duration_minutes} min · {link.timezone}
                          </span>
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
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                          link.is_active
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-[#8E8E98]"
                        }`}
                      >
                        {link.is_active ? "Active" : "Paused"}
                      </button>
                    </div>

                    <p className="mt-2.5 text-[12px] leading-relaxed text-[#9A9AA4]">
                      {link.description || link.availability_window}
                    </p>
                    <div className="mt-2 text-[11px] text-[#7A7A84]">
                      Availability: {link.availability_window}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#202026] pt-3 text-[12px]">
                    <span className="truncate font-mono text-[11px] text-violet-300">
                      /schedule/{link.slug}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(
                            `${window.location.origin}/scheduler?slug=${link.slug}`,
                          );
                          setCopiedSlug(link.slug);
                          window.setTimeout(() => setCopiedSlug(null), 1800);
                        }}
                        className="inline-flex items-center gap-1 rounded-[7px] border border-[#2A2A32] px-2.5 py-1 text-[11px] text-[#D4D4DC] hover:text-white"
                      >
                        {copiedSlug === link.slug ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedSlug === link.slug ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${link.title}`}
                        onClick={() => deleteLink.mutate(link.id)}
                        className="rounded-[7px] border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Guided First-Time Booking Link Claim Wizard */}
      <Modal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title={wizardStep === 1 ? "Claim Your Booking Link" : "Review & Save Booking Link"}
        description={
          wizardStep === 1
            ? "Configure your booking URL, duration, and local availability window."
            : "Confirm your local booking link settings (no external calendar is modified)."
        }
        className="max-w-lg"
      >
        {wizardStep === 1 ? (
          <div className="space-y-3.5 text-[12.5px]">
            <div>
              <label className="block text-[11.5px] text-[#A8A8B2]">Booking URL Slug</label>
              <div className="mt-1 flex items-center rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2">
                <span className="text-[#70707A]">fireflies.demo/</span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  className="flex-1 bg-transparent text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11.5px] text-[#A8A8B2]">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[11.5px] text-[#A8A8B2]">Meeting Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 30-Min Intro Call"
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11.5px] text-[#A8A8B2]">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] text-[#A8A8B2]">Timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York (ET)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PT)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] text-[#A8A8B2]">Availability Window</label>
              <input
                type="text"
                value={windowText}
                onChange={(e) => setWindowText(e.target.value)}
                className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200"
              >
                {formError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[#D4D4DC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleWizardNext}
                className="rounded-[9px] bg-[#7045EA] px-4 py-2 font-medium text-white hover:bg-[#5F35D8]"
              >
                Review Booking Page
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-[12.5px]">
            <div className="rounded-[12px] border border-[#24242A] bg-[#111114] p-4 space-y-2">
              <div className="text-[14px] font-semibold text-white">{title}</div>
              <div className="font-mono text-[11.5px] text-violet-300">
                fireflies.demo/{slugInput}
              </div>
              <div className="text-[#A8A8B2]">
                Host: {displayName} · {duration} min · {timezone}
              </div>
              <div className="text-[#8E8E98]">Availability: {windowText}</div>
            </div>
            <p className="text-[11px] text-[#8E8E98]">
              Read only, Fireflies asks before it writes anything. Saved locally to SQLite without touching external calendars.
            </p>
            {formError && (
              <div role="alert" className="text-[12px] text-rose-300">
                {formError}
              </div>
            )}
            <div className="flex justify-between gap-2">
              <button
                type="button"
                onClick={() => setWizardStep(1)}
                className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[#D4D4DC]"
              >
                Back
              </button>
              <button
                type="button"
                disabled={createLink.isPending}
                onClick={() => void handleWizardConfirm()}
                className="rounded-[9px] bg-[#7045EA] px-4 py-2 font-medium text-white hover:bg-[#5F35D8] disabled:opacity-50"
              >
                {createLink.isPending ? "Saving..." : "Confirm & Save"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Create Booking Link Modal (Preserves E2E J4 workflow) */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Booking Link"
        description="Persisted to SQLite scheduler_links table."
      >
        <form onSubmit={(e) => void handleQuickCreate(e)} className="space-y-3.5 text-[12.5px]">
          <div>
            <label className="block text-[11.5px] text-[#A8A8B2]">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 30-Min Discovery Call"
              className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] text-[#A8A8B2]">Duration (min)</label>
              <input
                type="number"
                min={5}
                max={240}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11.5px] text-[#A8A8B2]">Timezone</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11.5px] text-[#A8A8B2]">Availability Window</label>
            <input
              type="text"
              value={windowText}
              onChange={(e) => setWindowText(e.target.value)}
              className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-[#A8A8B2]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E10] px-3 py-2 text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[#D4D4DC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createLink.isPending}
              className="rounded-[9px] bg-[#7045EA] px-4 py-2 font-medium text-white hover:bg-[#5F35D8]"
            >
              {createLink.isPending ? "Creating..." : "Create Booking Link"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
