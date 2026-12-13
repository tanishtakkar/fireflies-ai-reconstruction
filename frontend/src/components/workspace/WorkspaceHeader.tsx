"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  Info,
  Menu,
  Mic,
  PanelLeftOpen,
  Search,
  Sparkles,
  Upload,
  Video,
  X,
} from "lucide-react";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { Modal } from "@/components/ui/Modal";
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks/useDashboardApi";
import { useWorkspace } from "./WorkspaceProvider";

type NotifTab = "all" | "updates" | "auto_fill" | "status";

/**
 * Top workspace header matching screenshot-2026-12-12-133157.png and
 * Notifications Drawer matching screenshot-2026-12-12-134133.png.
 */
export function WorkspaceHeader() {
  const {
    state,
    updateState,
    setMobileNavOpen,
    setSearchOpen,
  } = useWorkspace();

  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureModal, setCaptureModal] = useState<"live" | "upload" | "record" | null>(null);
  const [liveUrl, setLiveUrl] = useState("");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveLanguage, setLiveLanguage] = useState("English (Global)");
  const [liveUrlError, setLiveUrlError] = useState<string | null>(null);
  const [liveComingSoon, setLiveComingSoon] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<NotifTab>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const formatNotifTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const handleClearAllNotifications = () => {
    for (const n of items) {
      deleteNotif.mutate(n.id);
    }
  };

  const notifsQuery = useNotifications({
    category: notifTab === "all" ? undefined : notifTab,
    unreadOnly,
  });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotif = useDeleteNotification();

  const unreadCount = notifsQuery.data?.unread_count ?? 0;
  const items = notifsQuery.data?.items ?? [];

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-[#1A1A1A] bg-[#0B0B0B] px-3 py-2.5 sm:px-5">
      {/* Left: Mobile menu + mobile brand mark / Desktop collapsed sidebar restore */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <Link
          href="/dashboard"
          aria-label="Fireflies home"
          className="inline-flex items-center md:hidden"
        >
          <FirefliesLogo size={22} wordmarkClassName="text-[13.5px] font-medium text-[#F2F2F2]" />
        </Link>

        {state.sidebarCollapsed && (
          <button
            type="button"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                sidebarCollapsed: false,
              }))
            }
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white md:inline-flex"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Right Control Cluster */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Language Selector */}
        <LanguageSelector variant="compact" align="right" />

        {/* Global Search */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          title="Search workspace (Ctrl+K)"
          aria-label="Search workspace"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A0A0A0] transition-colors hover:bg-white/5 hover:text-white"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Free Workspace Indicator (Honest label, no hardcoded meeting cap) */}
        <Link
          href="/plan"
          title="Free workspace — all core features unlocked"
          className="ff-interactive hidden items-center gap-2 rounded-[9px] border border-[#222222] bg-[#121212] px-2.5 py-1 text-[12.5px] text-[#CCCCCC] hover:border-[#303030] hover:bg-[#191919] sm:inline-flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Free plan</span>
        </Link>

        {/* Upgrade (Informational Only — Zero Payment Fields) */}
        <Link
          href="/plan"
          className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-[13px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
        >
          Upgrade
        </Link>

        {/* Notification Bell + Tabbed Drawer (screenshot-134133) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setCaptureOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A0A0A0] transition-colors hover:bg-white/5 hover:text-white"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotifOpen(false)}
              />
              <div
                role="dialog"
                aria-label="Notifications drawer"
                className="ff-popover-enter absolute right-0 top-10 z-50 flex w-[470px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-xl border border-[#242428] bg-[#141416] text-xs shadow-2xl"
              >
                {/* Top Segmented Filters, Unread Checkbox, Mark Read & Clear All (Matches Reference 1:1) */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222226] px-3.5 py-2.5">
                  <div className="flex items-center gap-0.5 rounded-lg bg-[#1D1D22] p-0.5">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "updates", label: "Updates" },
                        { id: "auto_fill", label: "Auto-Fill" },
                        { id: "status", label: "Status", badge: "NEW" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setNotifTab(t.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          notifTab === t.id
                            ? "bg-[#2C2C34] text-white"
                            : "text-[#9A9AA4] hover:text-white"
                        }`}
                      >
                        <span>{t.label}</span>
                        {"badge" in t && (
                          <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-semibold text-emerald-300">
                            {t.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11.5px] text-[#A0A0A8]">
                      <input
                        type="checkbox"
                        checked={unreadOnly}
                        onChange={(e) => setUnreadOnly(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-[#34343E] bg-[#1A1A1E] accent-violet-500"
                      />
                      Unread
                    </label>
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      title="Mark all as read"
                      aria-label="Mark all notifications as read"
                      className="rounded p-1 text-[#8E8E98] hover:bg-white/5 hover:text-white"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAllNotifications}
                      disabled={items.length === 0}
                      className="text-[11.5px] font-medium text-[#A0A0A8] transition-colors hover:text-white disabled:opacity-40"
                    >
                      Clear all
                    </button>
                  </div>
                </div>

                {/* Dense Vertical Notification List */}
                <div className="max-h-[380px] overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="px-4 py-10 text-center text-[#707078]">
                      No notifications to show in this filter.
                    </div>
                  ) : (
                    <div>
                      <div className="px-4 pb-1 pt-3 text-[11.5px] font-medium text-[#80808A]">
                        New
                      </div>
                      <div className="divide-y divide-[#202026]">
                        {items.map((n) => (
                          <div
                            key={n.id}
                            className={`flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] ${
                              n.is_read ? "opacity-75" : ""
                            }`}
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7045EA] text-white">
                              <Sparkles className="h-4 w-4" />
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-[13px] font-medium text-[#F2F2F2]">
                                  {n.title}
                                </div>
                                <div className="flex shrink-0 items-center gap-2 text-[11px] text-[#7A7A86]">
                                  <span>{formatNotifTime(n.created_at)}</span>
                                  {!n.is_read && (
                                    <button
                                      type="button"
                                      onClick={() => markRead.mutate({ id: n.id, isRead: true })}
                                      title="Mark as read"
                                      aria-label="Mark notification as read"
                                      className="h-1.5 w-1.5 rounded-full bg-violet-400"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => deleteNotif.mutate(n.id)}
                                    aria-label="Dismiss notification"
                                    className="text-[#70707A] hover:text-white"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              <p className="mt-1 text-[12px] leading-relaxed text-[#9A9AA4]">
                                {n.body}
                              </p>
                              {n.action_label && n.action_href && (
                                <div className="mt-2.5">
                                  <Link
                                    href={n.action_href}
                                    onClick={() => {
                                      if (!n.is_read) markRead.mutate({ id: n.id, isRead: true });
                                      setNotifOpen(false);
                                    }}
                                    className="ff-interactive inline-flex items-center rounded-md bg-[#7045EA] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#6237DC]"
                                  >
                                    {n.action_label}
                                  </Link>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Pinned Scheduler Card */}
                <div className="border-t border-[#222226] p-3">
                  <Link
                    href="/scheduler"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#30254E] bg-[#1B162B] px-3.5 py-3 transition-colors hover:bg-[#221B36]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7045EA]/25 text-violet-300">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-[12.5px] font-medium text-[#F2F2F2]">
                          Fireflies Scheduler
                        </div>
                        <div className="text-[11px] text-[#A89EC9]">
                          Get a free booking link people can use to find time with you.
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#A89EC9]" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Violet Capture Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setCaptureOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-expanded={captureOpen}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#6237DC]"
          >
            <Video className="h-3.5 w-3.5" />
            <span>Capture</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-80" />
          </button>

          {captureOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setCaptureOpen(false)} />
              <div
                role="menu"
                aria-label="Capture options"
                className="ff-popover-enter absolute right-0 top-10 z-50 w-[224px] rounded-xl border border-[#242428] bg-[#161618] py-1.5 text-[13px] shadow-2xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCaptureOpen(false);
                    setCaptureModal("live");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[#E5E5EC] transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Video className="h-4 w-4 text-[#A0A0A8]" />
                  <span>Add to live meeting</span>
                </button>
                <Link
                  href="/scheduler"
                  role="menuitem"
                  onClick={() => setCaptureOpen(false)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-[#E5E5EC] transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Calendar className="h-4 w-4 text-[#A0A0A8]" />
                  <span>Schedule new meeting</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCaptureOpen(false);
                    setCaptureModal("upload");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[#E5E5EC] transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Upload className="h-4 w-4 text-[#A0A0A8]" />
                  <span>Upload audio or video</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCaptureOpen(false);
                    setCaptureModal("record");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[#E5E5EC] transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Mic className="h-4 w-4 text-[#A0A0A8]" />
                  <span>Start recording</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Capture: Add to Live Meeting Configuration Form (COMPARE3/Screenshot 2026-12-12 212955.png) */}
      <Modal
        open={captureModal === "live"}
        onClose={() => {
          setCaptureModal(null);
          setLiveUrlError(null);
          setLiveComingSoon(false);
        }}
        title="Add to live meeting"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLiveUrlError(null);
            setLiveComingSoon(false);
            const trimmed = liveUrl.trim();
            if (!trimmed) {
              setLiveUrlError("Please enter a valid meeting link.");
              return;
            }
            let parsed: URL;
            try {
              parsed = new URL(trimmed);
            } catch {
              setLiveUrlError("Enter a valid URL starting with https:// (e.g. https://meet.google.com/abc-mnop-xyz).");
              return;
            }
            const host = parsed.hostname.toLowerCase();
            const supported = [
              "meet.google.com",
              "zoom.us",
              "teams.microsoft.com",
              "teams.live.com",
              "webex.com",
            ];
            if (
              parsed.protocol !== "https:" ||
              !supported.some((d) => host === d || host.endsWith(`.${d}`))
            ) {
              setLiveUrlError(
                "Unsupported meeting domain. Enter a Google Meet, Zoom, Microsoft Teams, or Webex HTTPS link.",
              );
              return;
            }
            // Honest Coming Soon boundary: do NOT fabricate a bot join or create a fake meeting
            setLiveComingSoon(true);
          }}
          className="space-y-4 text-[12.5px]"
        >
          <div>
            <label htmlFor="live-meeting-url" className="block text-[12px] font-medium text-[#D4D4DC]">
              Meeting link
            </label>
            <input
              id="live-meeting-url"
              type="text"
              value={liveUrl}
              onChange={(e) => {
                setLiveUrl(e.target.value);
                if (liveUrlError) setLiveUrlError(null);
                if (liveComingSoon) setLiveComingSoon(false);
              }}
              placeholder="https://meet.google.com/abc-mnop-xyz"
              className="mt-1.5 w-full rounded-[10px] border border-[#2A2A32] bg-[#0E0E10] px-3.5 py-2.5 text-[13px] text-white placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="live-meeting-title" className="block text-[12px] text-[#9A9AA4]">
              Add Title <span className="text-[#6E6E78]">(Optional)</span>
            </label>
            <input
              id="live-meeting-title"
              type="text"
              value={liveTitle}
              onChange={(e) => setLiveTitle(e.target.value)}
              placeholder="e.g. Weekly Product Sync"
              className="mt-1.5 w-full rounded-[10px] border border-[#2A2A32] bg-[#0E0E10] px-3.5 py-2 text-[13px] text-white placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
            />
          </div>

          {liveUrlError && (
            <div
              role="alert"
              className="rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200"
            >
              {liveUrlError}
            </div>
          )}

          {liveComingSoon && (
            <div className="space-y-2.5 rounded-[10px] border border-amber-500/30 bg-amber-500/10 p-3 text-[12px] text-amber-200">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  <strong>Coming Soon:</strong> Live meeting bot joining and real-time speech-to-text
                  are not enabled in this local workspace. No bot joined this link and no fake meeting
                  was created.
                </span>
              </div>
              <div className="flex justify-end">
                <Link
                  href="/meetings/import"
                  onClick={() => setCaptureModal(null)}
                  className="rounded-[8px] bg-[#7045EA] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#5F35D8]"
                >
                  Import Transcript Instead
                </Link>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <select
                aria-label="Meeting language"
                value={liveLanguage}
                onChange={(e) => setLiveLanguage(e.target.value)}
                className="rounded-[8px] border border-[#2A2A32] bg-[#16161A] px-2.5 py-1.5 text-[12px] text-[#E5E5EC] focus:border-[#7045EA] focus:outline-none"
              >
                <option value="English (Global)">English (Global)</option>
                <option value="English (US)">English (US)</option>
                <option value="English (UK)">English (UK)</option>
                <option value="Spanish">Spanish</option>
                <option value="Hindi">Hindi</option>
                <option value="French">French</option>
              </select>
              <Link
                href="/settings"
                onClick={() => setCaptureModal(null)}
                className="text-[12px] text-[#9A9AA4] hover:text-white"
              >
                Auto-Join Settings
              </Link>
            </div>

            <button
              type="submit"
              className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#5F35D8]"
            >
              Start capture
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={captureModal === "upload"}
        onClose={() => setCaptureModal(null)}
        title="Upload Audio / Video & Transcripts"
        description="Import supported transcript files directly into your persisted meetings library."
      >
        <div className="space-y-4 text-xs text-[#B8B8C2]">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Audio/video speech-to-text transcription is not enabled in this local demo. Supported
              formats are <strong className="text-white">.vtt</strong>,{" "}
              <strong className="text-white">.txt</strong>, and{" "}
              <strong className="text-white">.json</strong> transcripts.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCaptureModal(null)}
              className="rounded-lg border border-[#2A2A32] bg-[#18181C] px-3 py-2 font-medium text-[#D4D4DC] hover:bg-[#222228]"
            >
              Cancel
            </button>
            <Link
              href="/meetings/import"
              onClick={() => setCaptureModal(null)}
              className="rounded-lg bg-[#7045EA] px-3.5 py-2 font-medium text-white hover:bg-[#6237DC]"
            >
              Open Transcript Import
            </Link>
          </div>
        </div>
      </Modal>

      <Modal
        open={captureModal === "record"}
        onClose={() => setCaptureModal(null)}
        title="Start Recording (Coming Soon)"
        description="Live microphone capture and speech-to-text are not active in this web demo."
      >
        <div className="space-y-4 text-xs text-[#B8B8C2]">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Live audio recording and real-time speech-to-text are outside the local demo scope. To
              analyze a conversation immediately, import a VTT, TXT, or JSON transcript.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCaptureModal(null)}
              className="rounded-lg border border-[#2A2A32] bg-[#18181C] px-3 py-2 font-medium text-[#D4D4DC] hover:bg-[#222228]"
            >
              Close
            </button>
            <Link
              href="/meetings/import"
              onClick={() => setCaptureModal(null)}
              className="rounded-lg bg-[#7045EA] px-3.5 py-2 font-medium text-white hover:bg-[#6237DC]"
            >
              Import Transcript
            </Link>
          </div>
        </div>
      </Modal>
    </header>
  );
}
