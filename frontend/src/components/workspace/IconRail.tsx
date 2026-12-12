"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  LogOut,
  Monitor,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Video,
  Zap,
} from "lucide-react";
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
  const router = useRouter();
  const {
    state,
    updateState,
    signOutDemo,
    setHelpModalOpen,
    setInviteModalOpen,
  } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);

  const initials = (state.session?.userName ?? "Alex Morgan")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label="Primary icon rail"
      className="relative z-30 hidden w-[48px] shrink-0 flex-col items-center justify-between border-r border-[#1F1F1F] bg-[#0B0B0B] py-3 md:flex"
    >
      {/* Top: Avatar + Primary Icons */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="relative mb-2">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            title={state.session?.userEmail ?? "Demo Workspace Profile"}
            aria-label="Workspace profile menu"
            aria-expanded={profileOpen}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 text-[11px] font-bold text-white ring-1 ring-white/20 transition-transform hover:scale-105"
          >
            {initials}
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />
              <div className="absolute left-12 top-0 z-50 grid w-[460px] grid-cols-[200px_1fr] overflow-hidden rounded-2xl border border-[#262626] bg-[#141414] text-xs shadow-2xl">
                {/* Left Column: Account & Links (screenshot-133353) */}
                <div className="flex flex-col justify-between border-r border-[#252525] p-3.5">
                  <div>
                    <div className="font-semibold text-white">
                      Hi {state.session?.userName ?? "Alex Morgan"}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#A0A0A0]">
                      {state.session?.userEmail ?? "alex.morgan@demo.fireflies.local"}
                    </div>

                    {/* Plan Meter */}
                    <div className="mt-3 rounded-lg border border-[#252525] bg-[#1A1A1A] p-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-white">Free</span>
                        <span className="text-emerald-400">Unlimited demo</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
                        <div className="h-full w-full rounded-full bg-emerald-500" />
                      </div>
                      <Link
                        href="/plan"
                        onClick={() => setProfileOpen(false)}
                        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 py-1.5 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                      >
                        <Zap className="h-3 w-3" />
                        View Plans
                      </Link>
                    </div>

                    {/* Nav Links */}
                    <div className="mt-3 space-y-0.5">
                      <Link
                        href="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#D4D4D4] hover:bg-white/5 hover:text-white"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#A0A0A0]" />
                        Settings
                      </Link>
                      <Link
                        href="/settings?scope=team&section=teammates"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#D4D4D4] hover:bg-white/5 hover:text-white"
                      >
                        <Users className="h-3.5 w-3.5 text-[#A0A0A0]" />
                        My team
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          updateState((prev) => ({
                            ...prev,
                            onboardingStep: 1,
                            onboardingCompleted: false,
                          }));
                          router.push("/onboarding");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[#D4D4D4] hover:bg-white/5 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#A0A0A0]" />
                        Re-run Onboarding
                      </button>
                      <div className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[#A0A0A0]">
                        <span>Theme</span>
                        <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300">
                          Dark
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      signOutDemo();
                      router.push("/auth/login");
                    }}
                    className="mt-3 flex w-full items-center gap-2 rounded-lg border-t border-[#252525] px-2 pt-2.5 text-rose-300 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout (Demo)
                  </button>
                </div>

                {/* Right Column: Apps & Scheduler Cards (screenshot-133353) */}
                <div className="space-y-2.5 p-3.5">
                  <div className="rounded-xl bg-gradient-to-r from-[#2D1B69] via-[#5B21B6] to-[#9D174D] px-3.5 py-2.5 text-white">
                    <div className="text-xs font-bold tracking-tight">
                      Your 2026 Workspace Recap
                    </div>
                    <div className="text-[10px] text-white/80">
                      Persisted SQLite analytics &amp; transcripts
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#252525] bg-[#1A1A1A] p-2.5">
                    <div className="flex items-center gap-2 font-medium text-white">
                      <Monitor className="h-3.5 w-3.5 text-sky-400" />
                      Desktop App (Reference)
                    </div>
                    <p className="mt-1 text-[11px] text-[#A0A0A0]">
                      Botless recording &amp; dictation reference card (web demo active).
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#252525] bg-[#1A1A1A] p-2.5">
                    <div className="flex items-center gap-2 font-medium text-white">
                      <Smartphone className="h-3.5 w-3.5 text-pink-400" />
                      Mobile Companion (Reference)
                    </div>
                    <p className="mt-1 text-[11px] text-[#A0A0A0]">
                      Responsive mobile web layout available at 390px viewport.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#252525] bg-[#1A1A1A] p-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-medium text-white">
                        <Chrome className="h-3.5 w-3.5 text-amber-400" />
                        Chrome Extension
                      </div>
                      <Link
                        href="/integrations/google-meet"
                        onClick={() => setProfileOpen(false)}
                        className="rounded border border-[#303030] px-2 py-0.5 text-[10px] font-medium text-[#D4D4D4] hover:bg-white/5"
                      >
                        Configure
                      </Link>
                    </div>
                  </div>

                  <Link
                    href="/scheduler"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-violet-500/30 bg-violet-500/10 p-2.5 transition-colors hover:bg-violet-500/20"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-violet-300" />
                      <div>
                        <div className="font-semibold text-white">Fireflies Scheduler</div>
                        <div className="text-[10px] text-violet-200/80">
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
    </aside>
  );
}
