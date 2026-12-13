"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, FileText, Search, X } from "lucide-react";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { GmailIcon } from "@/components/ui/BrandIcons";

interface SampleSearchRow {
  id: string;
  source: "docs" | "notion" | "fireflies";
  title: string;
  highlightTerm: string;
  keywords: string[];
}

const DEMO_SEARCH_ROWS: SampleSearchRow[] = [
  {
    id: "playbook",
    source: "docs",
    title: "Sales Playbook 2026",
    highlightTerm: "Sales",
    keywords: ["sales", "playbook", "2026", "q4", "revenue", "crm"],
  },
  {
    id: "battlecard",
    source: "notion",
    title: "Enterprise Sales Battlecard",
    highlightTerm: "Sales",
    keywords: ["sales", "enterprise", "battlecard", "pricing", "objections"],
  },
  {
    id: "review",
    source: "fireflies",
    title: "Sales Monthly Review",
    highlightTerm: "Sales",
    keywords: ["sales", "monthly", "review", "pipeline", "meeting", "q4"],
  },
  {
    id: "onboarding",
    source: "docs",
    title: "Customer Onboarding Checklist",
    highlightTerm: "Onboarding",
    keywords: ["onboarding", "customer", "checklist", "kickoff", "acme"],
  },
  {
    id: "marketing",
    source: "notion",
    title: "Q4 Marketing Launch Brief",
    highlightTerm: "Marketing",
    keywords: ["marketing", "q4", "launch", "campaign", "brief"],
  },
  {
    id: "standup",
    source: "fireflies",
    title: "Engineering Sprint Sync",
    highlightTerm: "Engineering",
    keywords: ["engineering", "sprint", "sync", "rfc", "tasks"],
  },
];

const FIVE_FEATURES = [
  {
    title: "Knowledge Base",
    desc: "Fred organizes notes, documents, projects, and conversations, ready whenever you need them.",
  },
  {
    title: "Knowledge Search",
    desc: "Ask Fred anything across your documents, messages, meetings, and work apps.",
  },
  {
    title: "Tasks",
    desc: "Fred tracks action items across meetings, email, and work apps, so nothing gets missed.",
  },
  {
    title: "Personal Assistant",
    desc: "Fred sends your daily brief and preps you for every meeting.",
  },
  {
    title: "Analytics",
    desc: "Fred tracks deal health, spots risks, and shows trends across customers, projects, & work.",
  },
] as const;

function SourceIcon({ source }: { source: SampleSearchRow["source"] }) {
  if (source === "docs") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#2563EB]/25 text-[#60A5FA]">
        <FileText className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (source === "notion") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white text-[11px] font-bold text-[#111111]">
        N
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#1F1533]">
      <FirefliesLogo size={15} showWordmark={false} />
    </span>
  );
}

function renderHighlightedTitle(title: string, query: string) {
  const q = query.trim();
  if (!q) return <span className="text-white/80">{title}</span>;
  const idx = title.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <span className="text-white/80">{title}</span>;
  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + q.length);
  const after = title.slice(idx + q.length);
  return (
    <span className="text-white/60">
      {before}
      <span className="font-medium text-white">{match}</span>
      {after}
    </span>
  );
}

export function FredFindsAnswersSection() {
  const t = useTranslations("homepage");
  const tCommon = useTranslations("common");
  const [query, setQuery] = useState("Sales");
  const [selectedId, setSelectedId] = useState<string>("playbook");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_SEARCH_ROWS.slice(0, 3);
    const hits = DEMO_SEARCH_ROWS.filter(
      (r) => r.title.toLowerCase().includes(q) || r.keywords.some((k) => k.includes(q)),
    );
    return hits.slice(0, 3);
  }, [query]);

  const matchCountLabel =
    query.trim().toLowerCase() === "sales"
      ? "12 matches"
      : `${filtered.length} ${filtered.length === 1 ? "match" : "matches"}`;

  return (
    <section
      id="fred-finds-answers"
      className="bg-[#08080A] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px]">
        {/* Left-Aligned Heading, Description & CTA */}
        <div>
          <h2 className="text-[28px] font-medium leading-[1.18] tracking-[-0.025em] text-[#F3F3F5] sm:text-[34px] lg:text-[38px]">
            {t("fredFindsAnswersTitle")}
          </h2>
          <p className="mt-4 max-w-[540px] text-[14.5px] leading-[1.55] text-[#9A9AA6]">
            {t("fredFindsAnswersDesc")}
          </p>
          <div className="mt-6">
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-b from-[#8A61FF] to-[#6B3DF0] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-[0_8px_24px_rgba(112,69,234,0.35)] transition-all hover:brightness-110"
            >
              <span>{tCommon("getStartedFree")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Large Rounded Dark Charcoal Outer Showcase Container */}
        <div className="mt-12 rounded-[24px] border border-white/[0.06] bg-[#0D0D10] p-6 sm:p-10 lg:px-14 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-14">
            {/* LEFT: Large Blue -> Indigo -> Purple Knowledge Search Illustration */}
            <div
              data-testid="fred-finds-answers-panel"
              className="relative flex min-h-[430px] items-end justify-center overflow-hidden rounded-[20px] px-5 pt-10 sm:min-h-[490px] sm:px-12 lg:min-h-[520px]"
              style={{
                background:
                  "linear-gradient(180deg, #1E39A0 0%, #2C3A9B 28%, #34216B 62%, #1D0B31 88%, #140522 100%)",
              }}
            >
              {/* Dark Central Search Interface Card */}
              <div className="w-full max-w-[420px] rounded-t-[20px] border border-b-0 border-white/[0.1] bg-[#0E0E12]/95 px-6 pb-5 pt-7 shadow-[0_-10px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
                {/* Interactive Search Input */}
                <div className="relative flex items-center rounded-[10px] border border-white/[0.12] bg-[#141419] px-3.5 py-2.5">
                  <Search className="h-4 w-4 shrink-0 text-white/45" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Preview knowledge search"
                    placeholder="Search demo knowledge..."
                    className="ml-2.5 w-full bg-transparent text-[13.5px] text-white placeholder:text-white/35 focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear preview search"
                      className="ml-1.5 rounded p-0.5 text-white/40 transition-colors hover:text-white/80"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Match Count */}
                <p
                  data-testid="fred-search-match-count"
                  className="mt-4 text-[12px] text-white/45"
                >
                  {matchCountLabel}
                </p>

                {/* Result Rows */}
                <div className="mt-3 space-y-2.5" data-testid="fred-search-results">
                  {filtered.length > 0 ? (
                    filtered.map((row) => {
                      const isSelected = selectedId === row.id;
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className={`flex w-full items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left text-[13.5px] transition-colors ${
                            isSelected
                              ? "border-white/20 bg-[#1B1B22]"
                              : "border-white/[0.06] bg-[#15151B] hover:border-white/15 hover:bg-[#191920]"
                          }`}
                        >
                          <SourceIcon source={row.source} />
                          <span className="truncate">
                            {renderHighlightedTitle(row.title, query)}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="rounded-[10px] border border-white/[0.06] bg-[#15151B] px-3.5 py-3 text-xs text-white/50">
                      No illustrative matches for &quot;{query}&quot;. Try &quot;Sales&quot; or
                      &quot;Q4&quot;.
                    </div>
                  )}

                  {/* Row 4: Gmail Result / Loading Skeleton Preview */}
                  <div
                    aria-hidden="true"
                    className="flex items-center gap-3 rounded-[10px] border border-white/[0.05] bg-[#14141A]/80 px-3.5 py-3 opacity-75"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white/[0.06]">
                      <GmailIcon className="h-3.5 w-3.5" />
                    </span>
                    <div className="ff-auth-shimmer h-2.5 w-32 rounded-full bg-white/[0.14]" />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Five Unboxed Plain-Text Feature Descriptions */}
            <div data-testid="fred-finds-answers-features" className="space-y-6">
              {FIVE_FEATURES.map((item) => (
                <div key={item.title}>
                  <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#8E8E9A]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
