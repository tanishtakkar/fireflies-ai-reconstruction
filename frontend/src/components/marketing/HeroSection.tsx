"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GmailIcon, ZoomIcon } from "@/components/ui/BrandIcons";
import { FredMascot } from "./FredMascot";
import { GlassShatterOverlay } from "./GlassShatterOverlay";

interface HeroSectionProps {
  onRequestDemo: () => void;
}

const ROTATING_CATEGORIES = ["Tasks", "Emails", "Meetings"] as const;

/** Deterministic subtle star positions across the upper sky (no hydration mismatch). */
const SKY_STARS = [
  { x: 6, y: 8, s: 1.5, o: 0.7 },
  { x: 14, y: 18, s: 2, o: 0.55 },
  { x: 22, y: 11, s: 1.5, o: 0.65 },
  { x: 31, y: 24, s: 1.5, o: 0.45 },
  { x: 38, y: 9, s: 2, o: 0.75 },
  { x: 47, y: 16, s: 1.5, o: 0.5 },
  { x: 56, y: 7, s: 2, o: 0.65 },
  { x: 64, y: 21, s: 1.5, o: 0.5 },
  { x: 73, y: 12, s: 2, o: 0.75 },
  { x: 81, y: 26, s: 1.5, o: 0.55 },
  { x: 89, y: 14, s: 2, o: 0.7 },
  { x: 94, y: 29, s: 1.5, o: 0.5 },
  { x: 11, y: 34, s: 1.5, o: 0.45 },
  { x: 26, y: 31, s: 1.5, o: 0.4 },
  { x: 69, y: 33, s: 1.5, o: 0.45 },
  { x: 85, y: 38, s: 1.5, o: 0.4 },
  { x: 4, y: 25, s: 1.5, o: 0.6 },
  { x: 96, y: 10, s: 1.5, o: 0.65 },
];

function AsanaTileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="7.5" r="3.4" fill="#F06A6A" />
      <circle cx="7.2" cy="15.8" r="3.4" fill="#F06A6A" />
      <circle cx="16.8" cy="15.8" r="3.4" fill="#F06A6A" />
    </svg>
  );
}

function SalesforceTileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M9.5 7.5a4.5 4.5 0 0 1 8.3 1.9A3.3 3.3 0 0 1 18.2 16H7.4a3.4 3.4 0 0 1-.8-6.7A4.2 4.2 0 0 1 9.5 7.5Z"
        fill="#00A1E0"
      />
    </svg>
  );
}

function SheetsTileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="#0F9D58" />
      <path d="M8.5 10.5h7M8.5 13.5h7M11.5 10.5v6" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function JiraTileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M12.6 4.5 19 10.9a1 1 0 0 1 0 1.4l-6.4 6.4-2.8-2.8 4.2-4.2-4.2-4.2 2.8-3Z" fill="#2684FF" />
      <path d="M9.2 8.7 13 12.5l-3.8 3.8-3.8-3.8 3.8-3.8Z" fill="#4C9AFF" />
    </svg>
  );
}

/**
 * Full-bleed scenic Fireflies-inspired Hero section matching the uploaded reference:
 * Starry night sky -> sunset horizon -> layered dark mountain silhouettes -> deep purple foreground,
 * dynamic two-line "Meet Fred [Mascot] / Your AI Teammate For [Category]" headline,
 * dual CTAs, and large illuminated dark-purple showcase panel with Fred & floating integration tiles.
 */
export function HeroSection({ onRequestDemo }: HeroSectionProps) {
  const t = useTranslations("hero");
  const tCommon = useTranslations("common");
  const prefersReducedMotion = useReducedMotion();
  const [catIndex, setCatIndex] = useState(0);

  const rotatingLabels = [
    t("categories.tasks"),
    t("categories.emails"),
    t("categories.meetings"),
  ];

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setCatIndex((prev) => (prev + 1) % ROTATING_CATEGORIES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const activeCategory = ROTATING_CATEGORIES[catIndex];

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-[112px] pb-16 sm:pt-[124px] sm:pb-20 lg:pt-[134px] lg:pb-24"
      style={{
        background:
          "linear-gradient(180deg, #091B52 0%, #15286B 22%, #392A73 41%, #7F4274 51%, #B96370 56%, #241046 61%, #16072D 80%, #0D031B 100%)",
      }}
    >
      {/* Subtle Starry Sky Layer */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%] overflow-hidden" aria-hidden="true">
        {SKY_STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.s}px`,
              height: `${star.s}px`,
              opacity: star.o,
            }}
          />
        ))}
      </div>

      {/* Layered Mountain Silhouette Horizon SVG */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[46%] h-[220px] w-full sm:top-[48%] lg:top-[47%]"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="h-full w-full"
          fill="none"
        >
          {/* Far mountain range */}
          <path
            d="M0 118 L120 92 L245 108 L390 78 L540 104 L690 86 L860 110 L1020 82 L1185 98 L1320 74 L1440 94 L1440 220 L0 220 Z"
            fill="#28164D"
            fillOpacity="0.88"
          />
          {/* Mid mountain ridge */}
          <path
            d="M0 144 L165 118 L310 134 L485 112 L645 138 L815 118 L990 140 L1155 116 L1335 132 L1440 120 L1440 220 L0 220 Z"
            fill="#1D0C3B"
            fillOpacity="0.94"
          />
          {/* Foreground ridge */}
          <path
            d="M0 172 L210 152 L420 168 L670 150 L920 170 L1180 152 L1440 166 L1440 220 L0 220 Z"
            fill="#14062A"
          />
        </svg>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1120px] px-4 text-center sm:px-6 lg:px-8">
        {/* Two-Line Dynamic Headline */}
        <h1 className="mx-auto max-w-4xl font-semibold tracking-[-0.025em] text-white">
          <span className="flex flex-wrap items-center justify-center gap-3 text-[36px] leading-[1.14] sm:gap-3.5 sm:text-[48px] lg:text-[58px]">
            <span>{t("meetFred")}</span>
            <FredMascot variant="badge" />
          </span>

          <span className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 text-[32px] leading-[1.16] sm:text-[46px] lg:text-[56px]">
            <span>{t("yourAiTeammateFor")}</span>
            <span className="relative inline-flex h-[1.18em] min-w-[4.6ch] items-center justify-start overflow-hidden align-bottom text-left">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeCategory}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -14 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block bg-gradient-to-r from-[#C8B5FF] via-[#B294FF] to-[#9E7CFF] bg-clip-text text-transparent"
                >
                  {rotatingLabels[catIndex] ?? activeCategory}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        </h1>

        {/* Dual Horizontally Aligned CTA Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
          <Link
            href="/auth/signup"
            className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/20 bg-gradient-to-b from-[#8A61FF] to-[#6B3DF0] px-5 py-2.5 text-[13.5px] font-medium text-white shadow-[0_8px_28px_rgba(122,77,245,0.45)] transition-all hover:brightness-110 sm:px-6 sm:py-3 sm:text-[14px]"
          >
            <span>{tCommon("getStartedFree")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={onRequestDemo}
            className="inline-flex items-center justify-center rounded-[10px] border border-white/25 bg-white/[0.12] px-5 py-2.5 text-[13.5px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/[0.2] sm:px-6 sm:py-3 sm:text-[14px]"
          >
            {tCommon("requestDemo")}
          </button>
        </div>

        {/* Large Rounded Dark-Purple Showcase Panel */}
        <div className="mx-auto mt-10 max-w-[920px] sm:mt-12">
          <div
            className="relative overflow-hidden rounded-[22px] border border-white/15 px-4 pb-8 pt-12 shadow-[0_28px_90px_rgba(74,18,136,0.55)] sm:px-10 sm:pb-10 sm:pt-16"
            style={{
              background:
                "radial-gradient(ellipse 85% 65% at 50% 8%, rgba(132, 34, 212, 0.85) 0%, rgba(74, 15, 138, 0.72) 40%, rgba(25, 6, 52, 0.96) 82%, rgba(16, 4, 34, 1) 100%)",
            }}
          >
            {/* Subtle top illuminated edge highlight */}
            <div
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
              aria-hidden="true"
            />

            {/* Cinematic Glass Shatter Reveal Overlay */}
            <GlassShatterOverlay />

            {/* Floating Integration Tiles Arc + Centered Fred Mascot */}
            <div className="relative mx-auto flex min-h-[250px] max-w-[720px] items-end justify-center sm:min-h-[320px] lg:min-h-[360px]">
              {/* Left 3 floating tiles (Asana, Salesforce, Zoom) */}
              <div
                className="absolute bottom-[18%] left-[4%] flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-[22%] sm:left-[7%] sm:h-12 sm:w-12"
                title="Asana"
              >
                <AsanaTileIcon />
              </div>

              <div
                className="absolute bottom-[36%] left-[13%] flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-[38%] sm:left-[16%] sm:h-12 sm:w-12"
                title="Salesforce"
              >
                <SalesforceTileIcon />
              </div>

              <div
                className="absolute bottom-[51%] left-[24%] hidden h-12 w-12 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:flex"
                title="Zoom"
              >
                <ZoomIcon className="h-5 w-5" />
              </div>

              {/* Center Standing Fred Mascot */}
              <div className="relative z-10 flex flex-col items-center">
                <FredMascot
                  variant="full"
                  className="h-[175px] w-[150px] drop-shadow-[0_18px_36px_rgba(124,82,246,0.4)] sm:h-[215px] sm:w-[185px] lg:h-[240px] lg:w-[205px]"
                />
              </div>

              {/* Right 3 floating tiles (Gmail, Google Sheets, Jira) */}
              <div
                className="absolute bottom-[51%] right-[24%] hidden h-12 w-12 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:flex"
                title="Gmail"
              >
                <GmailIcon className="h-5 w-5" />
              </div>

              <div
                className="absolute bottom-[36%] right-[13%] flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-[38%] sm:right-[16%] sm:h-12 sm:w-12"
                title="Google Sheets"
              >
                <SheetsTileIcon />
              </div>

              <div
                className="absolute bottom-[18%] right-[4%] flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 bg-[#1B1132]/85 shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-[22%] sm:right-[7%] sm:h-12 sm:w-12"
                title="Jira"
              >
                <JiraTileIcon />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
