"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Layers, Plus, Search, Sparkles } from "lucide-react";
import { INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { IntegrationIcon } from "@/components/workspace/IntegrationIcon";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

const CATEGORIES = [
  "All",
  "Communication",
  "Calendar",
  "Video Conferencing",
  "Productivity & CRM",
] as const;

export default function IntegrationsDirectoryPage() {
  const { state, toggleIntegration } = useWorkspace();
  const [tab, setTab] = useState<"discover" | "connected">("discover");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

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
      item.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="h-full overflow-y-auto bg-[#111214]">
      {/* Top Tabs Header (screenshot-133522 / 133548) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2028] px-6 py-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-sm font-semibold text-white">Integrations</h1>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            Demo Connections
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab("discover")}
            className={`border-b-2 pb-1.5 pt-1 transition-colors ${
              tab === "discover"
                ? "border-violet-500 text-white"
                : "border-transparent text-[#9CA3AF] hover:text-white"
            }`}
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => setTab("connected")}
            className={`border-b-2 pb-1.5 pt-1 transition-colors ${
              tab === "connected"
                ? "border-violet-500 text-white"
                : "border-transparent text-[#9CA3AF] hover:text-white"
            }`}
          >
            Connected ({connectedItems.length})
          </button>
        </div>

        <div className="w-24" />
      </div>

      {/* Featured Banner on Discover Tab (screenshot-133522) */}
      {tab === "discover" && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
          <div className="grid items-center gap-6 overflow-hidden rounded-2xl border border-[#2B2233] bg-gradient-to-r from-[#231924] via-[#241B29] to-[#1A1A26] p-6 md:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="text-lg font-bold text-white">Slack &amp; CRM Auto-Sync</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  DEMO
                </span>
              </div>
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#D1D5DB]">
                Automatically route meeting summaries, action items, and AI Skill highlights into
                Slack, Gmail, HubSpot, and Notion using local demonstration toggles.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleIntegration("slack")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C4DFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B3BF5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {state.connectedIntegrations.includes("slack")
                    ? "Slack Connected (Demo)"
                    : "Connect Slack (Demo)"}
                </button>
                <Link
                  href="/integrations/hubspot"
                  className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white hover:bg-white/10"
                >
                  Explore HubSpot
                </Link>
              </div>
            </div>

            <div className="hidden rounded-xl border border-[#2D2F3F] bg-[#14151C] p-4 text-xs md:block">
              <div className="font-semibold text-white">Product Strategy Review</div>
              <div className="mt-2 space-y-1.5 text-[11px] text-[#B6BAC7]">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                  Summary &amp; 3 action items synced (Demo)
                </div>
                <p className="text-[#9CA3AF]">
                  Decision: Approved FTS5 search and card-free Free Forever access.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        {/* Category Pills + Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? "border-violet-500/60 bg-violet-500/15 text-white"
                    : "border-[#232530] bg-[#15161C] text-[#9CA3AF] hover:border-[#343747] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 rounded-xl border border-[#262834] bg-[#15161C] px-3.5 py-2 sm:w-64">
            <Search className="h-4 w-4 text-[#7F8496]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search integrations..."
              className="w-full bg-transparent text-xs text-white placeholder-[#6B7280] focus:outline-none"
            />
          </div>
        </div>

        {/* Connected Empty State (screenshot-133548) */}
        {tab === "connected" && filtered.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#262834] bg-[#16171E] text-[#9CA3AF]">
              <Layers className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-white">
              No integrations connected yet
            </h2>
            <p className="mt-1 max-w-sm text-xs text-[#9CA3AF]">
              You don&apos;t have any demo integrations connected yet. Explore connectors to test
              auto-sync configurations.
            </p>
            <button
              type="button"
              onClick={() => setTab("discover")}
              className="mt-4 rounded-lg bg-[#7C4DFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B3BF5]"
            >
              Discover
            </button>
          </div>
        ) : (
          /* 3-Column App Cards Grid (screenshot-133522 / 133534) */
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isConnected = state.connectedIntegrations.includes(item.slug);
              return (
                <div
                  key={item.slug}
                  className="group flex flex-col justify-between rounded-2xl border border-[#22242E] bg-[#15161C] p-5 transition-all hover:border-[#36394A] hover:bg-[#191B23]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#282B38] bg-[#1B1D26]">
                        <IntegrationIcon slug={item.slug} className="h-5 w-5" />
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleIntegration(item.slug)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                          isConnected
                            ? "bg-emerald-500/15 text-emerald-300 hover:bg-rose-500/15 hover:text-rose-300"
                            : "bg-white/5 text-[#9CA3AF] hover:bg-violet-500/20 hover:text-violet-200"
                        }`}
                      >
                        {isConnected ? "Connected (Demo)" : "+ Connect"}
                      </button>
                    </div>

                    <Link href={`/integrations/${item.slug}`}>
                      <h2 className="mt-4 text-sm font-semibold text-white group-hover:text-violet-200">
                        {item.name}
                      </h2>
                    </Link>
                    <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#20222C] pt-3 text-xs">
                    <span className="text-[#6B7280]">{item.category}</span>
                    <Link
                      href={`/integrations/${item.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-violet-300 hover:text-white"
                    >
                      Configure
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
