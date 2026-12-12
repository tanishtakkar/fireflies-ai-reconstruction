"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { RequestDemoModal } from "@/components/marketing/RequestDemoModal";
import {
  readStoredDismissals,
  resolveActiveCampaign,
  writeStoredDismissals,
  type ResolvedCampaign,
} from "@/lib/campaigns";

interface MarketingShellProps {
  children: (helpers: { openRequestDemo: () => void }) => ReactNode;
  showAnnouncementBar?: boolean;
  headerPrimaryCtaLabel?: string;
  headerPrimaryCtaHref?: string;
}

export function MarketingShell({
  children,
  showAnnouncementBar = true,
  headerPrimaryCtaLabel,
  headerPrimaryCtaHref,
}: MarketingShellProps) {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [activeCampaign, setActiveCampaign] = useState<ResolvedCampaign | null>(null);

  useEffect(() => {
    if (!showAnnouncementBar) return;
    const now = new Date();
    const dismissals = readStoredDismissals(now);
    const resolved = resolveActiveCampaign({ now, dismissals });
    setActiveCampaign(resolved);
  }, [showAnnouncementBar]);

  const handleDismissBanner = () => {
    if (!activeCampaign) return;
    const now = new Date();
    const existing = readStoredDismissals(now);
    const updated = {
      ...existing,
      [activeCampaign.instanceId]: activeCampaign.cycleEndsAtMs,
    };
    writeStoredDismissals(updated);
    setActiveCampaign(null);
  };

  const hasBanner = Boolean(showAnnouncementBar && activeCampaign);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Dynamic Date-Aware Seasonal / Product Announcement Bar */}
      {hasBanner && activeCampaign && (
        <div
          role="region"
          aria-label="Product announcement"
          className="fixed inset-x-0 top-0 z-[60] flex h-9 items-center justify-center bg-gradient-to-r from-[#5B35D5] via-[#7045EA] to-[#6339E3] px-3 pr-9 text-center text-xs text-white"
        >
          <div className="mx-auto flex min-w-0 max-w-6xl items-center justify-center gap-2 overflow-hidden">
            <span className="hidden rounded bg-emerald-400 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black sm:inline-block">
              {activeCampaign.campaign.offer?.badgeLabel ?? "NEW"}
            </span>
            <span className="min-w-0 truncate font-medium text-white/95">
              <span className="font-semibold">{activeCampaign.campaign.title}:</span>{" "}
              <span className="hidden sm:inline">{activeCampaign.campaign.message}</span>
            </span>
            <Link
              href={activeCampaign.campaign.ctaUrl}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-white underline decoration-white/60 underline-offset-2 hover:decoration-white"
            >
              {activeCampaign.campaign.ctaLabel}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <button
            type="button"
            onClick={handleDismissBanner}
            aria-label="Dismiss announcement"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className={`relative ${hasBanner ? "pt-9" : ""}`}>
        <MarketingHeader
          onRequestDemo={() => setDemoModalOpen(true)}
          primaryCtaLabel={headerPrimaryCtaLabel}
          primaryCtaHref={headerPrimaryCtaHref}
          topOffsetClass={hasBanner ? "top-9" : "top-0"}
        />
        <main>{children({ openRequestDemo: () => setDemoModalOpen(true) })}</main>
        <MarketingFooter />
      </div>

      <RequestDemoModal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
    </div>
  );
}
