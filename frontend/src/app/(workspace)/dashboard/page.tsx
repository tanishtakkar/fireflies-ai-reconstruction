"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarCheck, Rss, X } from "lucide-react";
import { AskFredComposer } from "@/components/workspace/AskFredComposer";
import { QuickActionCards } from "@/components/workspace/QuickActionCards";
import { PersonalAssistantBanner } from "@/components/workspace/PersonalAssistantBanner";

function DashboardContent() {
  const searchParams = useSearchParams();
  const panel = searchParams.get("panel");

  return (
    <div className="flex min-h-full flex-col items-center justify-between px-4 pb-20 pt-8 sm:px-8 sm:pb-10 sm:pt-12">
      {/* Optional Daily Brief / Meeting Prep contextual strip when triggered from sidebar */}
      {(panel === "daily-brief" || panel === "meeting-prep") && (
        <div className="mb-6 w-full max-w-[660px] rounded-2xl border border-violet-500/25 bg-[#161616] p-4 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-white">
              {panel === "daily-brief" ? (
                <>
                  <Rss className="h-4 w-4 text-violet-400" />
                  <span>Daily Brief (Demo Preview)</span>
                </>
              ) : (
                <>
                  <CalendarCheck className="h-4 w-4 text-emerald-400" />
                  <span>Meeting Prep (Demo Preview)</span>
                </>
              )}
            </div>
            <Link
              href="/dashboard"
              aria-label="Close contextual brief"
              className="rounded p-1 text-[#A0A0A0] hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-2 leading-relaxed text-[#A0A0A0]">
            {panel === "daily-brief"
              ? "Synthetic preview: 2 action items due this week and 1 webhook retry blocker flagged in staging. Live persisted meeting briefs connect in Phase 5."
              : "Synthetic preview: Upcoming Architecture Review at 2:00 PM with 3 attendees. Connect Google Calendar (Demo) or import transcripts in Phase 5."}
          </p>
        </div>
      )}

      {/* Main Centered Assistant & 4 Quick Actions (download (8).png) */}
      <div className="my-auto flex w-full flex-col items-center py-6">
        <AskFredComposer />
        <QuickActionCards />
      </div>

      {/* Bottom Personal Assistant Promo Banner (download (8).png) */}
      <div className="mt-8 flex w-full justify-center pb-16 lg:pb-10">
        <PersonalAssistantBanner />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full items-center justify-center text-xs text-[#A0A0A0]">
          Loading workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
