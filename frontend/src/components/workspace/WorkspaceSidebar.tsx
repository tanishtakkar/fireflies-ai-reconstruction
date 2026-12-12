"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  Layers,
  ListTodo,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Rss,
  X,
} from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { useWorkspace } from "./WorkspaceProvider";

interface SidebarNavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { label: "Daily Brief", href: "/daily-brief", icon: <Rss className="h-3.5 w-3.5" /> },
  { label: "Meeting Prep", href: "/meeting-prep", icon: <CalendarCheck className="h-3.5 w-3.5" /> },
  { label: "Scheduler", href: "/scheduler", icon: <CalendarClock className="h-3.5 w-3.5" /> },
  { label: "Task Manager", href: "/tasks", icon: <ListTodo className="h-3.5 w-3.5" /> },
  { label: "Email Assistant", href: "/email-assistant", icon: <GmailIcon className="h-3.5 w-3.5" /> },
  { label: "Slack Assistant", href: "/slack-assistant", icon: <SlackIcon className="h-3.5 w-3.5" /> },
];

/**
 * Secondary 220px navigation sidebar matching download (8).png.
 * Collapsible on desktop/tablet and renders as a slide-over drawer on mobile.
 */
export function WorkspaceSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    updateState,
    activeChatId,
    setActiveChatId,
    mobileNavOpen,
    setMobileNavOpen,
  } = useWorkspace();

  const handleNewChat = () => {
    setActiveChatId(null);
    setMobileNavOpen(false);
    router.push("/dashboard");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111216] px-3 py-3 text-[#D1D5DB]">
      <div className="flex flex-col overflow-hidden">
        {/* + New Chat + Collapse Control */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex flex-1 items-center gap-2 rounded-lg border border-[#262833] bg-[#181920] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#343747] hover:bg-[#1E2029]"
          >
            <Plus className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <span>New Chat</span>
          </button>

          <button
            type="button"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                sidebarCollapsed: true,
              }))
            }
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7F8496] transition-colors hover:bg-white/5 hover:text-white md:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/5 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Workspace Links (exact order from download (8).png) */}
        <nav aria-label="Workspace navigation" className="mt-3 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const baseHref = item.href.split("?")[0] ?? item.href;
            const isActive =
              baseHref !== "/dashboard" && pathname === baseHref;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#1C1E28] font-medium text-white"
                    : "text-[#B6BAC7] hover:bg-[#181921] hover:text-white"
                }`}
              >
                <span className="text-[#9CA3AF]">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Chats History Section (download (8).png) */}
        <div className="mt-6 flex-1 overflow-y-auto">
          <div className="px-2.5 text-[11px] font-semibold tracking-wide text-[#7F8496]">
            Chats
          </div>

          {state.demoChats.length === 0 ? (
            <p className="mt-2 px-2.5 text-xs text-[#6B7280]">No chats yet</p>
          ) : (
            <ul className="mt-2 space-y-0.5">
              {state.demoChats.map((chat) => {
                const isSelected = activeChatId === chat.id && pathname === "/dashboard";
                return (
                  <li key={chat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChatId(chat.id);
                        setMobileNavOpen(false);
                        router.push("/dashboard");
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-[#1E202B] font-medium text-white"
                          : "text-[#9CA3AF] hover:bg-[#181921] hover:text-white"
                      }`}
                    >
                      <MessageSquare className="h-3 w-3 shrink-0" />
                      <span className="truncate">{chat.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Connectors Link (download (8).png) */}
      <div className="border-t border-[#1D1F27] pt-2.5">
        <Link
          href="/integrations"
          onClick={() => setMobileNavOpen(false)}
          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
            pathname === "/integrations"
              ? "bg-[#1C1E28] font-medium text-white"
              : "text-[#B6BAC7] hover:bg-[#181921] hover:text-white"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Layers className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <span>Connectors</span>
          </span>
          {state.connectedIntegrations.length > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              {state.connectedIntegrations.length}
            </span>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Secondary Sidebar (220px) */}
      {!state.sidebarCollapsed && (
        <aside
          aria-label="Secondary workspace sidebar"
          className="hidden w-[220px] shrink-0 border-r border-[#1E2028] md:block"
        >
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile workspace navigation"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 h-full w-[260px] border-r border-[#242632] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
