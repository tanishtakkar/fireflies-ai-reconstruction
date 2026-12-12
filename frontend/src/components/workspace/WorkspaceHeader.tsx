"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  Menu,
  PanelLeftOpen,
  Search,
  Sparkles,
  Upload,
  Video,
  X,
} from "lucide-react";
import { ZoomIcon } from "@/components/ui/BrandIcons";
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
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<NotifTab>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);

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
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-[#1D1D1D] bg-[#111111] px-3 py-2.5 sm:px-5">
      {/* Left: Mobile menu / Desktop collapsed sidebar restore */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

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

        {/* Free Workspace Indicator (Non-blocking) */}
        <Link
          href="/plan"
          title="Free workspace — all core features unlocked"
          className="hidden items-center gap-2 rounded-lg px-2 py-1 text-[13px] text-[#CCCCCC] transition-colors hover:bg-white/5 sm:inline-flex"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-emerald-500/15 text-[11px] font-semibold text-emerald-400">
            3
          </span>
          <span>Free meetings</span>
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
                className="absolute right-0 top-10 z-50 flex w-[360px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-[#262626] bg-[#141414] text-xs shadow-2xl"
              >
                {/* Top Tabs & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252525] px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: "all", label: `All · ${notifsQuery.data?.total ?? 0}` },
                        { id: "updates", label: "Updates" },
                        { id: "auto_fill", label: "Auto-Fill" },
                        { id: "status", label: "Status" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setNotifTab(t.id)}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          notifTab === t.id
                            ? "bg-[#252734] text-white"
                            : "text-[#A0A0A0] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex cursor-pointer items-center gap-1 text-[11px] text-[#A0A0A0]">
                      <input
                        type="checkbox"
                        checked={unreadOnly}
                        onChange={(e) => setUnreadOnly(e.target.checked)}
                        className="h-3 w-3 rounded border-[#343746] bg-[#1A1A1A] accent-violet-500"
                      />
                      Unread
                    </label>
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      title="Mark all as read"
                      aria-label="Mark all notifications as read"
                      className="rounded p-1 text-[#A0A0A0] hover:bg-white/5 hover:text-white"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Notification List */}
                <div className="max-h-[360px] space-y-2 overflow-y-auto p-3">
                  {items.length === 0 ? (
                    <div className="py-8 text-center text-[#707070]">
                      No notifications in this filter.
                    </div>
                  ) : (
                    items.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-3 transition-colors ${
                          n.is_read
                            ? "border-[#252525] bg-[#161616]"
                            : "border-violet-500/25 bg-[#1B1C26]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                              <Sparkles className="h-3.5 w-3.5" />
                            </span>
                            <div className="font-semibold text-white">{n.title}</div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {!n.is_read && (
                              <button
                                type="button"
                                onClick={() => markRead.mutate({ id: n.id, isRead: true })}
                                title="Mark read"
                                className="h-2 w-2 rounded-full bg-rose-500"
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => deleteNotif.mutate(n.id)}
                              aria-label="Dismiss notification"
                              className="text-[#707070] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1.5 pl-8 text-[11px] leading-relaxed text-[#A0A0A0]">
                          {n.body}
                        </p>
                        {n.action_label && n.action_href && (
                          <div className="mt-2.5 pl-8">
                            <Link
                              href={n.action_href}
                              onClick={() => {
                                if (!n.is_read) markRead.mutate({ id: n.id, isRead: true });
                                setNotifOpen(false);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#7045EA] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#6237DC]"
                            >
                              {n.action_label}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Bottom Pinned Scheduler Promo (screenshot-134133) */}
                <div className="border-t border-[#252525] p-2.5">
                  <Link
                    href="/scheduler"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-violet-500/25 bg-violet-500/10 p-2.5 transition-colors hover:bg-violet-500/20"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                        <Calendar className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="font-semibold text-white">Fireflies Scheduler</div>
                        <div className="text-[10px] text-[#B5B5B5]">
                          Get a free booking link people can use to find time with you.
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-violet-300" />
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
            <div className="absolute right-0 top-10 z-50 w-60 rounded-xl border border-[#262626] bg-[#151515] p-1.5 text-xs shadow-2xl">
              <Link
                href="/meetings/import"
                onClick={() => setCaptureOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#E5E7EB] hover:bg-white/5 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5 text-violet-400" />
                <div>
                  <div className="font-medium">Upload / Import Transcript</div>
                  <div className="text-[10px] text-[#A0A0A0]">TXT, VTT, JSON import</div>
                </div>
              </Link>
              <Link
                href="/meetings"
                onClick={() => setCaptureOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#E5E7EB] hover:bg-white/5 hover:text-white"
              >
                <Video className="h-3.5 w-3.5 text-emerald-400" />
                <div>
                  <div className="font-medium">Open Meetings Library</div>
                  <div className="text-[10px] text-[#A0A0A0]">Persisted SQLite library</div>
                </div>
              </Link>
              <Link
                href="/integrations/zoom"
                onClick={() => setCaptureOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#E5E7EB] hover:bg-white/5 hover:text-white"
              >
                <ZoomIcon className="h-3.5 w-3.5" />
                <div>
                  <div className="font-medium">Connect Zoom (Demo)</div>
                  <div className="text-[10px] text-[#A0A0A0]">Auto-join configuration</div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
