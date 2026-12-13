"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BarChart2,
  Bot,
  Calendar,
  Chrome,
  Download,
  HelpCircle,
  Home,
  Layers,
  Monitor,
  Settings,
  Smartphone,
  Sparkles,
  UserPlus,
  Video,
  Zap,
} from "lucide-react";
import { useAnalyticsOverview } from "@/hooks/useDashboardApi";
import { useWorkspace } from "./WorkspaceProvider";

const PRIMARY_RAIL_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/meetings", label: "Meetings", icon: Video },
  { href: "/scheduler", label: "Scheduler", icon: Calendar },
  { href: "/ai-skills", label: "AI Skills", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/voice-agents", label: "Voice Agents", icon: Bot },
  { href: "/plan", label: "Plan & Upgrade", icon: Zap, showDot: true },
];

/**
 * Far-left 46px icon rail matching REFERENCE IMAGES/DASHBOARD/screenshot-2026-12-12-133157.png
 * and 2-column Account Popover matching screenshot-2026-12-12-133353.png.
 */
export function IconRail() {
  const pathname = usePathname();
  const {
    state,
    signOutDemo,
    setHelpModalOpen,
    setInviteModalOpen,
    setActiveOnboardingModal,
  } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);
  const [loginNotice, setLoginNotice] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    setProfileOpen(false);
    try {
      await signOutDemo();
      window.location.replace("/");
    } catch {
      setIsLoggingOut(false);
      setLogoutError("Unable to confirm logout with the server. Your session may still be active—please try again.");
    }
  };
  const analyticsQuery = useAnalyticsOverview();
  const totalMeetings = analyticsQuery.data?.total_meetings ?? 0;
  const usedMinutes = Math.round(analyticsQuery.data?.total_duration_minutes ?? 0);
  const storagePct = Math.min(100, Math.max(usedMinutes > 0 ? 4 : 0, Math.round((usedMinutes / 400) * 100)));
  const meetingsPct = Math.min(100, Math.max(totalMeetings > 0 ? 12 : 0, Math.round((totalMeetings / 10) * 100)));

  return (
    <aside
      aria-label="Primary icon rail"
      className="relative z-30 hidden w-[48px] shrink-0 flex-col items-center justify-between border-r border-[#1A1A1A] bg-[#080808] py-3 md:flex"
    >
      {/* Top: Official Brand Mark + Primary Icons */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="relative mb-2">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            title={state.session?.userEmail ?? "Fireflies Workspace Profile"}
            aria-label="Workspace profile menu"
            aria-expanded={profileOpen}
            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-[#0E0B22] ring-1 ring-white/15 transition-all hover:scale-105 hover:ring-violet-400/50"
          >
            <Image
              src="/brand/brand-mark.webp"
              alt="Fireflies brand mark"
              width={32}
              height={32}
              priority
              className="h-full w-full object-contain"
            />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />
              <div className="ff-popover-enter absolute left-12 top-0 z-50 grid w-[500px] max-w-[calc(100vw-4rem)] grid-cols-[225px_1fr] overflow-hidden rounded-xl border border-[#262626] bg-[#161618] text-xs shadow-2xl">
                {/* Left Column: Account, Usage, Storage & Links (Matches Reference 1:1) */}
                <div className="flex flex-col justify-between border-r border-[#242428] px-4 py-3.5">
                  <div>
                    <div className="text-[13.5px] font-medium text-[#F2F2F2]">
                      Hi {state.session?.userName ?? "Alex Morgan"}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#8E8E98]">
                      {state.session?.userEmail ?? "alex.morgan@demo.fireflies.local"}
                    </div>

                    {/* Free Plan Meter (Real SQLite Meeting Count) */}
                    <div className="mt-3.5 border-t border-[#242428] pt-3">
                      <div className="text-[12.5px] font-medium text-[#E5E5EC]">Free</div>
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#24242C]">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${meetingsPct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px] text-[#8E8E98]">
                        {totalMeetings} persisted meeting{totalMeetings === 1 ? "" : "s"} · Unlimited free
                      </div>
                      <Link
                        href="/plan"
                        onClick={() => setProfileOpen(false)}
                        className="ff-interactive mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-[#132920] py-1.5 text-[12px] font-medium text-emerald-300 hover:bg-[#19382B]"
                      >
                        <Zap className="h-3 w-3" />
                        Upgrade
                      </Link>
                    </div>

                    {/* Storage Meter (Real SQLite Transcribed Minutes) */}
                    <div className="mt-3.5 border-t border-[#242428] pt-3">
                      <div className="text-[12.5px] font-medium text-[#E5E5EC]">Storage</div>
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#24242C]">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${storagePct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px] text-[#8E8E98]">
                        {usedMinutes} / 400 mins
                      </div>
                    </div>

                    {/* Account Navigation Links */}
                    <div className="mt-3 border-t border-[#242428] pt-2 space-y-0.5 text-[12.5px]">
                      <Link
                        href="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-md px-1.5 py-1.5 text-[#D4D4DC] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        Settings
                      </Link>
                      <Link
                        href="/settings?scope=team&section=teammates"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-md px-1.5 py-1.5 text-[#D4D4DC] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        My team
                      </Link>
                      <button
                        type="button"
                        onClick={() => setLoginNotice((v) => !v)}
                        className="flex w-full items-center justify-between rounded-md px-1.5 py-1.5 text-left text-[#D4D4DC] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <span>Manage web logins</span>
                      </button>
                      {loginNotice && (
                        <div className="rounded-md border border-[#2A2A32] bg-[#111115] px-2 py-1.5 text-[10.5px] text-[#8E8E98]">
                          Local demo session active (no external OAuth sessions).
                        </div>
                      )}
                      <Link
                        href="/settings?scope=team&section=rules"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-md px-1.5 py-1.5 text-[#D4D4DC] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        Platform rules
                      </Link>
                      <div className="flex items-center justify-between rounded-md px-1.5 py-1.5 text-[#D4D4DC]">
                        <span className="inline-flex items-center gap-1.5">
                          <span>Theme</span>
                          <span className="rounded bg-[#221D3A] px-1.5 py-0.5 text-[9.5px] font-medium text-violet-300">
                            BETA
                          </span>
                        </span>
                        <span className="text-[11.5px] text-[#8E8E98]">Dark</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 border-t border-[#242428] pt-2">
                    <button
                      type="button"
                      disabled={isLoggingOut}
                      onClick={() => void handleLogout()}
                      className="block w-full rounded-md px-1.5 py-1.5 text-left text-[12.5px] text-[#D4D4DC] transition-colors hover:bg-white/5 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>

                {/* Right Column: Recap, Apps & Scheduler Cards (Matches Reference 1:1) */}
                <div className="space-y-2.5 p-3">
                  <Link
                    href="/analytics"
                    onClick={() => setProfileOpen(false)}
                    className="block rounded-xl bg-gradient-to-r from-[#2A1F5D] via-[#4C2488] to-[#8C2B6B] px-3.5 py-3 text-white transition-opacity hover:opacity-95"
                  >
                    <div className="text-[13.5px] font-semibold tracking-tight">
                      Your 2026 Recap is here
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-white/75">
                      View workspace analytics &amp; transcripts
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setActiveOnboardingModal("desktop");
                    }}
                    className="ff-card-hover block w-full rounded-xl border border-[#242428] bg-[#1C1C20] p-3 text-left hover:border-[#32323A] hover:bg-[#222227]"
                  >
                    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#F2F2F2]">
                      <Monitor className="h-3.5 w-3.5 text-sky-400" />
                      <span>Desktop App</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#8E8E98]">
                      Preview botless recording &amp; dictation workflows (web demo).
                    </p>
                    <span className="mt-2 inline-block rounded border border-[#2E2E36] bg-[#141418] px-2 py-0.5 text-[10px] text-[#A0A0A8]">
                      Preview
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setActiveOnboardingModal("mobile");
                    }}
                    className="ff-card-hover block w-full rounded-xl border border-[#242428] bg-[#1C1C20] p-3 text-left hover:border-[#32323A] hover:bg-[#222227]"
                  >
                    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#F2F2F2]">
                      <Smartphone className="h-3.5 w-3.5 text-pink-400" />
                      <span>Mobile App</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#8E8E98]">
                      Preview responsive mobile web workspace (no native install).
                    </p>
                    <span className="mt-2 inline-block rounded border border-[#2E2E36] bg-[#141418] px-2 py-0.5 text-[10px] text-[#A0A0A8]">
                      Preview
                    </span>
                  </button>

                  <div className="rounded-xl border border-[#242428] bg-[#1C1C20] p-3">
                    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#F2F2F2]">
                      <Chrome className="h-3.5 w-3.5 text-amber-400" />
                      <span>Chrome Extension</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#8E8E98]">
                      Capture Google Meet calls with demo auto-join configuration.
                    </p>
                    <Link
                      href="/integrations/google-meet"
                      onClick={() => setProfileOpen(false)}
                      className="mt-2 inline-block rounded border border-[#32323A] bg-[#141418] px-2.5 py-1 text-[11px] font-medium text-[#D4D4DC] hover:bg-white/5 hover:text-white"
                    >
                      Configure
                    </Link>
                  </div>

                  <Link
                    href="/scheduler"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#322754] bg-[#1E1730] p-3 transition-colors hover:bg-[#251D3B]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7045EA]/25 text-violet-300">
                        <Calendar className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="text-[12.5px] font-medium text-[#F2F2F2]">
                          Fireflies Scheduler
                        </div>
                        <div className="text-[10.5px] text-[#A89EC9]">
                          Claim your free booking link
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-violet-300" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {PRIMARY_RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              className={`group relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-[#1C1C1C] text-[#F2F2F2]"
                  : "text-[#7A7A7A] hover:bg-[#161616] hover:text-[#F2F2F2]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.showDot && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
              )}
              <span className="pointer-events-none absolute left-12 z-40 hidden whitespace-nowrap rounded-md border border-[#2A2A2A] bg-[#181818] px-2 py-1 text-[11px] font-medium text-[#F2F2F2] shadow-lg group-hover:block">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Bottom Utility Icons */}
      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setInviteModalOpen(true)}
          title="Invite teammates"
          aria-label="Invite teammates"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#808080] transition-colors hover:bg-[#171820] hover:text-white"
        >
          <UserPlus className="h-4 w-4" />
        </button>

        <Link
          href="/meetings/import"
          title="Upload / Import transcript"
          aria-label="Upload or import transcript"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            pathname === "/meetings/import"
              ? "bg-[#202020] text-white"
              : "text-[#808080] hover:bg-[#171820] hover:text-white"
          }`}
        >
          <Download className="h-4 w-4" />
        </Link>

        <Link
          href="/integrations"
          title="Integrations & Connectors"
          aria-label="Integrations and Connectors"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            pathname.startsWith("/integrations")
              ? "bg-[#202020] text-white"
              : "text-[#808080] hover:bg-[#171820] hover:text-white"
          }`}
        >
          <Layers className="h-4 w-4" />
        </Link>

        <Link
          href="/settings"
          title="Workspace Settings"
          aria-label="Workspace Settings"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            pathname.startsWith("/settings")
              ? "bg-[#202020] text-white"
              : "text-[#808080] hover:bg-[#171820] hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={() => setHelpModalOpen(true)}
          title="Help & Keyboard Shortcuts"
          aria-label="Help and keyboard shortcuts"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#808080] transition-colors hover:bg-[#171820] hover:text-white"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>
      {logoutError && (
        <div
          role="alert"
          data-testid="logout-error-toast"
          className="fixed bottom-5 right-5 z-[90] flex max-w-sm items-start gap-3 rounded-xl border border-rose-500/40 bg-[#1B1116] px-4 py-3 text-[12.5px] text-rose-200 shadow-2xl"
        >
          <span className="flex-1 leading-relaxed">{logoutError}</span>
          <button
            type="button"
            onClick={() => setLogoutError(null)}
            aria-label="Dismiss logout error"
            className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-rose-300 hover:bg-rose-500/20 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}
    </aside>
  );
}
