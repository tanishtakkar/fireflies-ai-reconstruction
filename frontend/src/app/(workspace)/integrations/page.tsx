"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Layers, MessageSquarePlus, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { IntegrationIcon } from "@/components/workspace/IntegrationIcon";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

const MORE_CATEGORIES = [
  "Communication",
  "Calendar",
  "Video Conferencing",
  "Productivity & CRM",
] as const;

type CategoryFilter = "All" | (typeof MORE_CATEGORIES)[number];

export default function IntegrationsDirectoryPage() {
  const { state, toggleIntegration } = useWorkspace();
  const [tab, setTab] = useState<"discover" | "connected">("discover");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [moreOpen, setMoreOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const connectedItems = INTEGRATIONS_CATALOG.filter((item) =>
    state.connectedIntegrations.includes(item.slug),
  );

  const sourceList = tab === "connected" ? connectedItems : INTEGRATIONS_CATALOG;

  const filtered = sourceList.filter((item) => {
    const matchesCat = category === "All" || item.category === category;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="h-full overflow-y-auto bg-[#0B0B0B]">
      {/* Top Tabs Header — Reference Screen 5 */}
      <div className="flex items-center justify-between border-b border-[#222222] px-6">
        <div className="flex min-w-[140px] items-center gap-2 py-3">
          <h1 className="text-[14px] font-semibold text-[#F2F2F2]">Integrations</h1>
          <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-[#8E8E8E]">
            Demo
          </span>
        </div>

        <div className="flex items-center gap-7 text-[13px] font-medium" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "discover"}
            onClick={() => setTab("discover")}
            className={`border-b-2 py-3 transition-colors ${
              tab === "discover"
                ? "border-[#7045EA] text-[#F2F2F2]"
                : "border-transparent text-[#8E8E8E] hover:text-[#E5E5E5]"
            }`}
          >
            Discover
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "connected"}
            onClick={() => setTab("connected")}
            className={`border-b-2 py-3 transition-colors ${
              tab === "connected"
                ? "border-[#7045EA] text-[#F2F2F2]"
                : "border-transparent text-[#8E8E8E] hover:text-[#E5E5E5]"
            }`}
          >
            Connected{connectedItems.length > 0 ? ` (${connectedItems.length})` : ""}
          </button>
        </div>

        <div className="hidden min-w-[140px] sm:block" />
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-6 py-5">
        {/* Toolbar Row: All + More ▾ (left) and Search input (right) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setMoreOpen(false);
              }}
              className={`rounded-[8px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                category === "All"
                  ? "border-[#7045EA]/60 bg-[#19142B] text-[#F2F2F2]"
                  : "border-[#242424] bg-[#141414] text-[#A0A0A0] hover:border-[#303030] hover:text-[#F2F2F2]"
              }`}
            >
              All
            </button>

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  category !== "All"
                    ? "border-[#7045EA]/60 bg-[#19142B] text-[#F2F2F2]"
                    : "border-[#242424] bg-[#141414] text-[#A0A0A0] hover:border-[#303030] hover:text-[#F2F2F2]"
                }`}
              >
                <span>{category === "All" ? "More" : category}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full z-30 mt-1.5 w-52 rounded-[10px] border border-[#262626] bg-[#141414] p-1 shadow-2xl"
                >
                  {MORE_CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setCategory(cat);
                          setMoreOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[12.5px] transition-colors ${
                          active
                            ? "bg-[#19142B] text-white"
                            : "text-[#CCCCCC] hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span>{cat}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#9B7EF5]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex w-full items-center gap-2 rounded-[10px] border border-[#262626] bg-[#141414] px-3 py-1.5 sm:w-64 focus-within:border-[#7045EA]/70">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#7A7A7A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search integrations"
              className="w-full bg-transparent text-[12.5px] text-[#F2F2F2] placeholder-[#707070] focus:outline-none"
            />
          </div>
        </div>

        {/* Share Feedback link directly beneath All */}
        <div className="mt-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setFeedbackSent(false);
              setFeedbackText("");
              setFeedbackOpen(true);
            }}
            className="inline-flex items-center gap-1.5 text-[12px] text-[#8E8E8E] transition-colors hover:text-[#E5E5E5]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Share Feedback</span>
          </button>
          <span className="text-[11px] text-[#666666]">
            {filtered.length} {filtered.length === 1 ? "integration" : "integrations"} · Local demo toggles
          </span>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#242424] bg-[#141414] text-[#8E8E8E]">
              <Layers className="h-5 w-5" />
            </span>
            <h2 className="mt-3.5 text-[15px] font-medium text-[#F2F2F2]">
              {tab === "connected" ? "No integrations connected yet" : "No matching integrations"}
            </h2>
            <p className="mt-1 max-w-sm text-[12.5px] text-[#8E8E8E]">
              {tab === "connected"
                ? "Connect any demo integration from the Discover tab to configure local auto-sync preferences."
                : "Try clearing your search query or switching back to All categories."}
            </p>
            <button
              type="button"
              onClick={() => {
                if (tab === "connected") setTab("discover");
                setCategory("All");
                setSearch("");
              }}
              className="mt-4 rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
            >
              {tab === "connected" ? "Browse Discover" : "Reset Filters"}
            </button>
          </div>
        ) : (
          /* 3-Column Compact App Cards Grid — Reference Screen 5 */
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isConnected = state.connectedIntegrations.includes(item.slug);
              return (
                <div
                  key={item.slug}
                  className="group relative flex flex-col rounded-[14px] border border-[#222222] bg-[#141414] p-5 transition-colors hover:border-[#323232] hover:bg-[#181818]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/integrations/${item.slug}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#282828] bg-[#1C1C1C]"
                    >
                      <IntegrationIcon slug={item.slug} className="h-5 w-5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleIntegration(item.slug)}
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                        isConnected
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                          : "border border-[#2A2A2A] bg-white/[0.03] text-[#9A9A9A] hover:border-[#7045EA]/50 hover:bg-[#19142B] hover:text-[#E5E5E5]"
                      }`}
                    >
                      {isConnected ? "Connected (Demo)" : "Connect"}
                    </button>
                  </div>

                  <Link href={`/integrations/${item.slug}`} className="mt-3.5 block flex-1">
                    <h2 className="text-[14px] font-medium text-[#F2F2F2] transition-colors group-hover:text-white">
                      {item.name}
                    </h2>
                    <div className="mt-0.5 text-[11.5px] text-[#707070]">
                      Fireflies · {item.category} · Demo
                    </div>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-[#9A9A9A]">
                      {item.description}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Honest Share Feedback Modal */}
      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Share Integration Feedback"
        description="Suggest a connector or workflow improvement for this demonstration workspace."
      >
        {feedbackSent ? (
          <div className="space-y-4 text-[12.5px]">
            <div className="rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-200">
              Thanks! Your feedback was recorded locally in this demo session (no external service is contacted).
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!feedbackText.trim()) return;
              setFeedbackSent(true);
            }}
            className="space-y-3"
          >
            <textarea
              rows={3}
              required
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Which integration or workflow would you like to see?"
              className="w-full rounded-[10px] border border-[#2A2A2A] bg-[#0F0F0F] px-3 py-2.5 text-[13px] text-[#F2F2F2] placeholder-[#6B6B6B] focus:border-[#7045EA] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className="rounded-[9px] border border-[#2A2A2A] px-3.5 py-2 text-[12px] text-[#D4D4D4] hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
