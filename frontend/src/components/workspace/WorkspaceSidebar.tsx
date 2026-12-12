"use client";

import { useState, type ReactNode } from "react";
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
  Trash2,
  X,
} from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";
import { useChatConversations, useDeleteChatConversation } from "@/hooks/useChatApi";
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
 * Secondary 228px navigation sidebar with SQLite-persisted AskFred chat history.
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

  const conversationsQuery = useChatConversations();
  const deleteConversation = useDeleteChatConversation();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const conversations = conversationsQuery.data?.items ?? [];

  const handleNewChat = () => {
    setActiveChatId(null);
    setMobileNavOpen(false);
    router.push("/dashboard");
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    await deleteConversation.mutateAsync(confirmDeleteId);
    if (activeChatId === confirmDeleteId) {
      setActiveChatId(null);
    }
    setConfirmDeleteId(null);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0E0E0E] px-3 py-3 text-[#C8C8C8]">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* + New Chat + Collapse Control */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-[#242424] bg-[#161616] px-3 text-[13px] font-medium text-[#F2F2F2] transition-colors hover:border-[#323232] hover:bg-[#1C1C1C]"
          >
            <Plus className="h-3.5 w-3.5 text-[#8E8E8E]" />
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
            className="hidden h-9 w-8 shrink-0 items-center justify-center rounded-lg text-[#7A7A7A] transition-colors hover:bg-white/5 hover:text-[#F2F2F2] md:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/5 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Workspace Links */}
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
                className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors ${
                  isActive
                    ? "bg-[#1C1C1C] font-medium text-[#F2F2F2]"
                    : "font-normal text-[#A8A8A8] hover:bg-[#161616] hover:text-[#F2F2F2]"
                }`}
              >
                <span className={isActive ? "text-[#F2F2F2]" : "text-[#808080]"}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Persisted SQLite Chats History Section */}
        <div className="mt-6 flex-1 overflow-y-auto">
          <div className="px-2.5 text-[11.5px] font-medium text-[#707070]">
            Chats
          </div>

          {conversations.length === 0 ? (
            <p className="mt-2 px-2.5 text-[12.5px] text-[#666666]">No chats yet</p>
          ) : (
            <ul className="mt-2 space-y-0.5">
              {conversations.map((chat) => {
                const isSelected = activeChatId === chat.id && pathname === "/dashboard";
                return (
                  <li key={chat.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChatId(chat.id);
                        setMobileNavOpen(false);
                        router.push("/dashboard");
                      }}
                      className={`flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 text-left text-[12.5px] transition-colors ${
                        isSelected
                          ? "bg-[#1C1C1C] font-medium text-[#F2F2F2]"
                          : "text-[#9A9A9A] hover:bg-[#161616] hover:text-[#F2F2F2]"
                      }`}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#707070]" />
                      <span className="truncate">{chat.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(chat.id)}
                      aria-label={`Delete chat ${chat.title}`}
                      className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#707070] hover:bg-rose-500/10 hover:text-rose-300 group-hover:inline-flex"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Connectors Link */}
      <div className="border-t border-[#1D1D1D] pt-2.5">
        <Link
          href="/integrations"
          onClick={() => setMobileNavOpen(false)}
          className={`flex h-9 items-center justify-between rounded-lg px-2.5 text-[13.5px] transition-colors ${
            pathname === "/integrations"
              ? "bg-[#1C1C1C] font-medium text-[#F2F2F2]"
              : "text-[#A8A8A8] hover:bg-[#161616] hover:text-[#F2F2F2]"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Layers className="h-3.5 w-3.5 text-[#808080]" />
            <span>Connectors</span>
          </span>
          {state.connectedIntegrations.length > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
              {state.connectedIntegrations.length}
            </span>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {!state.sidebarCollapsed && (
        <aside
          aria-label="Secondary workspace sidebar"
          className="hidden w-[228px] shrink-0 border-r border-[#1F1F1F] md:block"
        >
          {sidebarContent}
        </aside>
      )}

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
          <div className="relative z-10 h-full w-[260px] border-r border-[#262626] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete conversation?"
        description="This permanently deletes the conversation and all its messages from SQLite."
      >
        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteConversation.isPending}
            onClick={() => void handleConfirmDelete()}
            className="rounded-lg bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-500"
          >
            {deleteConversation.isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </>
  );
}
