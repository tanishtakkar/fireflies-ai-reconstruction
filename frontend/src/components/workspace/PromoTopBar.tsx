"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import {
  DEFAULT_CAMPAIGNS,
  markCampaignDismissed,
  parsePreviewDateParam,
  readStoredDismissals,
  resolveActiveCampaign,
  writeStoredDismissals,
  type CampaignTheme,
  type DismissalMap,
} from "@/lib/campaigns";

const THEME_STYLES: Record<
  CampaignTheme,
  { bar: string; icon: string; cta: string; badge: string }
> = {
  neutral: {
    bar: "border-[#241E3A] bg-[#161226]",
    icon: "text-[#9B7BF7]",
    cta: "text-[#A88BFF] hover:text-white",
    badge: "bg-[#7045EA] text-white",
  },
  "black-friday": {
    bar: "border-[#292242] bg-[#15131E]",
    icon: "text-[#A88BFF]",
    cta: "text-[#B69DFF] hover:text-white",
    badge: "bg-[#7045EA] text-white",
  },
  festive: {
    bar: "border-[#342B22] bg-[#1A151B]",
    icon: "text-[#D4AF5A]",
    cta: "text-[#E2C275] hover:text-white",
    badge: "bg-[#8B6A2B] text-[#FFF8E7]",
  },
  "new-year": {
    bar: "border-[#2B2640] bg-[#161522]",
    icon: "text-[#C7C9D9]",
    cta: "text-[#B8A4FF] hover:text-white",
    badge: "bg-[#4A3F7A] text-[#F2F2F2]",
  },
  valentine: {
    bar: "border-[#33212D] bg-[#1A1318]",
    icon: "text-[#D982B5]",
    cta: "text-[#E69BC6] hover:text-white",
    badge: "bg-[#8A3B6A] text-white",
  },
  spring: {
    bar: "border-[#1F3027] bg-[#121915]",
    icon: "text-[#6CC49B]",
    cta: "text-[#8AD6B1] hover:text-white",
    badge: "bg-[#245940] text-white",
  },
  summer: {
    bar: "border-[#332B1D] bg-[#191611]",
    icon: "text-[#D9A754]",
    cta: "text-[#E8BD74] hover:text-white",
    badge: "bg-[#7A5921] text-white",
  },
  autumn: {
    bar: "border-[#34251C] bg-[#1A1411]",
    icon: "text-[#D98A54]",
    cta: "text-[#E8A374] hover:text-white",
    badge: "bg-[#7C4421] text-white",
  },
};

/**
 * Date-aware, configuration-driven top announcement banner.
 *
 * - Hydration-safe: resolves active campaign on client mount using either real clock
 *   or optional `?bannerDate=YYYY-MM-DDTHH:mm:ss` (+ optional `&bannerTz=Asia/Kolkata`) preview params.
 * - Per-campaign dismissal: dismissing one campaign ID hides only that campaign cycle
 *   and allows subsequent campaigns to appear automatically.
 */
export function PromoTopBar() {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [tzOverride, setTzOverride] = useState<string | undefined>(undefined);
  const [dismissals, setDismissals] = useState<DismissalMap>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const previewDate = parsePreviewDateParam(params.get("bannerDate"));
    const previewTz = params.get("bannerTz")?.trim() || undefined;
    const effectiveNow = previewDate ?? new Date();

    setNow(effectiveNow);
    setTzOverride(previewTz);
    setDismissals(readStoredDismissals(effectiveNow));
    setMounted(true);

    // If using real clock (not preview override), re-evaluate every 60s so transitions happen automatically
    if (!previewDate) {
      const interval = window.setInterval(() => {
        const tick = new Date();
        setNow(tick);
        setDismissals(readStoredDismissals(tick));
      }, 60_000);
      return () => window.clearInterval(interval);
    }
    return undefined;
  }, []);

  const active =
    mounted && now
      ? resolveActiveCampaign({
          campaigns: DEFAULT_CAMPAIGNS,
          now,
          dismissals,
          timezoneOverride: tzOverride,
        })
      : null;

  const theme = active ? THEME_STYLES[active.campaign.theme] : THEME_STYLES.neutral;

  const handleDismiss = () => {
    if (!active || !now) return;
    const next = markCampaignDismissed(active, dismissals, now);
    setDismissals(next);
    writeStoredDismissals(next);
  };

  return (
    <AnimatePresence initial={false}>
      {active && (
        <motion.div
          key={active.instanceId}
          data-campaign-id={active.campaign.id}
          data-campaign-instance={active.instanceId}
          initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className={`relative z-30 overflow-hidden border-b ${theme.bar}`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2 px-10 py-1.5 text-center text-[12px] text-[#E5E5E5]">
            {active.campaign.icon && (
              <span aria-hidden="true" className={`text-[12px] ${theme.icon}`}>
                {active.campaign.icon}
              </span>
            )}
            <span className="font-medium text-[#F2F2F2]">{active.campaign.title}</span>
            <span className="hidden text-white/25 sm:inline">·</span>
            <span className="text-[#B8B8C2]">{active.campaign.message}</span>
            {active.campaign.offer?.badgeLabel && (
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-medium tracking-wide ${theme.badge}`}
              >
                {active.campaign.offer.badgeLabel}
              </span>
            )}
            <Link
              href={active.campaign.ctaUrl}
              className={`inline-flex items-center gap-1 font-medium transition-colors ${theme.cta}`}
            >
              <span>{active.campaign.ctaLabel}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={`Dismiss ${active.campaign.title} announcement`}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#8A8A8A] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
