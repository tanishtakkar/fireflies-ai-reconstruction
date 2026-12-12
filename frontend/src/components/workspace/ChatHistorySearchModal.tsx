"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageSquare, Search, X } from "lucide-react";
import { useSearchChatConversations, type ChatConversationOut } from "@/hooks/useChatApi";
import { useWorkspace } from "./WorkspaceProvider";

function getDateGroupLabel(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "Older";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const sevenDaysAgo = startOfToday - 7 * 86_400_000;
  const ts = dt.getTime();
  if (ts >= startOfToday) return "Today";
  if (ts >= startOfYesterday) return "Yesterday";
  if (ts >= sevenDaysAgo) return "Previous 7 Days";
  return "Older";
}

const GROUP_ORDER = ["Today", "Yesterday", "Previous 7 Days", "Older"] as const;

export function ChatHistorySearchModal() {
  const router = useRouter();
  const { chatSearchOpen, setChatSearchOpen, setActiveChatId, setMobileNavOpen } = useWorkspace();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 200);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (chatSearchOpen) {
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
      setDebouncedQuery("");
    }
  }, [chatSearchOpen]);

  const searchQuery = useSearchChatConversations(debouncedQuery, chatSearchOpen);
  const items = useMemo(() => searchQuery.data?.items ?? [], [searchQuery.data?.items]);

  const grouped = useMemo(() => {
    const map = new Map<string, ChatConversationOut[]>();
    for (const item of items) {
      const label = getDateGroupLabel(item.updated_at);
      const list = map.get(label) ?? [];
      list.push(item);
      map.set(label, list);
    }
    return GROUP_ORDER.filter((g) => (map.get(g)?.length ?? 0) > 0).map((label) => ({
      label,
      items: map.get(label) ?? [],
    }));
  }, [items]);

  const flatOrdered = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  const openConversation = (id: string) => {
    setActiveChatId(id);
    setChatSearchOpen(false);
    setMobileNavOpen(false);
    router.push("/dashboard");
  };

  useEffect(() => {
    if (!chatSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setChatSearchOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (flatOrdered.length > 0 ? (prev + 1) % flatOrdered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          flatOrdered.length > 0 ? (prev - 1 + flatOrdered.length) % flatOrdered.length : 0,
        );
      } else if (e.key === "Enter" && flatOrdered[selectedIndex]) {
        e.preventDefault();
        openConversation(flatOrdered[selectedIndex].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!chatSearchOpen) return null;

  let runningIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search Chat History"
      onClick={() => setChatSearchOpen(false)}
    >
      <div
        className="w-full max-w-[540px] overflow-hidden rounded-[14px] border border-[#26262A] bg-[#161618] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Row */}
        <div className="flex items-center gap-3 border-b border-[#242428] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#808088]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search Chat History"
            aria-label="Search Chat History"
            className="w-full bg-transparent text-[14px] text-[#F2F2F2] placeholder-[#787880] focus:outline-none"
          />
          {searchQuery.isFetching && (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#8E8E98]" />
          )}
          <button
            type="button"
            onClick={() => setChatSearchOpen(false)}
            aria-label="Close chat history search"
            className="rounded-md p-1 text-[#808088] transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Date-Grouped Conversation Results */}
        <div className="max-h-[380px] overflow-y-auto px-2 py-2.5">
          {searchQuery.isError ? (
            <div className="px-3 py-6 text-center text-[12.5px] text-rose-300">
              Unable to load chat history: {searchQuery.error.message}
            </div>
          ) : searchQuery.isLoading ? (
            <div className="px-3 py-8 text-center text-[12.5px] text-[#808088]">
              Loading conversations...
            </div>
          ) : flatOrdered.length === 0 ? (
            <div className="px-3 py-8 text-center text-[12.5px] text-[#808088]">
              {debouncedQuery
                ? `No conversations matching "${debouncedQuery}".`
                : "No persisted AskFred conversations yet."}
            </div>
          ) : (
            <div className="space-y-3">
              {grouped.map((group) => (
                <div key={group.label}>
                  <div className="px-3 pb-1.5 text-[11.5px] font-medium text-[#7A7A84]">
                    {group.label}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((conv) => {
                      const idx = runningIdx++;
                      const isHighlighted = idx === selectedIndex;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => openConversation(conv.id)}
                          className={`flex w-full flex-col rounded-[9px] px-3 py-2 text-left transition-colors ${
                            isHighlighted
                              ? "bg-white/[0.07] text-white"
                              : "text-[#D4D4DC] hover:bg-white/[0.05] hover:text-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-2 text-[13.5px] font-medium">
                              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#7A7A84]" />
                              <span className="truncate">{conv.title}</span>
                            </span>
                            <span className="shrink-0 text-[11px] text-[#70707A]">
                              {conv.message_count} msg{conv.message_count === 1 ? "" : "s"}
                            </span>
                          </div>
                          {conv.matched_snippet && (
                            <p className="mt-1 line-clamp-1 pl-5 text-[11.5px] text-[#8E8E98]">
                              {conv.matched_snippet}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
