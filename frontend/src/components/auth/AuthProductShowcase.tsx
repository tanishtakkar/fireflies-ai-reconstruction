"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import {
  ArrowUp,
  CheckCircle2,
  FileText,
  Plus,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";

const CAPABILITY_HIGHLIGHTS = [
  { label: "Meeting summaries", icon: <Sparkles className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "Interactive transcripts", icon: <FileText className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "Search across meetings", icon: <Search className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "AI-powered follow-ups", icon: <CheckCircle2 className="h-3.5 w-3.5 text-[#A88BFF]" /> },
] as const;

const INITIAL_VARS: CSSProperties = {
  "--light-x": "50%",
  "--light-y": "42%",
  "--card-rx": "0deg",
  "--card-ry": "0deg",
  "--card-tx": "0px",
  "--card-ty": "0px",
  "--comp-rx": "0deg",
  "--comp-ry": "0deg",
  "--comp-tx": "0px",
  "--comp-ty": "0px",
  "--icon-tx": "0px",
  "--icon-ty": "0px",
} as CSSProperties;

/**
 * Cursor-responsive right-side Authentication Product Showcase.
 * Drives ambient lighting, restrained 3D card tilt, independent composer parallax,
 * and floating integration icons via rAF + CSS custom properties (zero per-move React rerenders).
 */
export function AuthProductShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ nx: 0, ny: 0, active: false });
  const currentRef = useRef({ nx: 0, ny: 0 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);

    let rafId = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const el = containerRef.current;
      if (el) {
        if (reducedMotionRef.current) {
          el.style.setProperty("--light-x", "50%");
          el.style.setProperty("--light-y", "42%");
          el.style.setProperty("--card-rx", "0deg");
          el.style.setProperty("--card-ry", "0deg");
          el.style.setProperty("--card-tx", "0px");
          el.style.setProperty("--card-ty", "0px");
          el.style.setProperty("--comp-rx", "0deg");
          el.style.setProperty("--comp-ry", "0deg");
          el.style.setProperty("--comp-tx", "0px");
          el.style.setProperty("--comp-ty", "0px");
          el.style.setProperty("--icon-tx", "0px");
          el.style.setProperty("--icon-ty", "0px");
        } else {
          const t = (now - startTs) / 1000;
          // Subtle idle breathing when pointer is outside container
          const idleX = targetRef.current.active ? 0 : Math.sin(t * 0.45) * 0.14;
          const idleY = targetRef.current.active ? 0 : Math.cos(t * 0.38) * 0.12;

          const desiredX = targetRef.current.active ? targetRef.current.nx : idleX;
          const desiredY = targetRef.current.active ? targetRef.current.ny : idleY;

          // Smooth damped interpolation (no snapping or wobble)
          currentRef.current.nx += (desiredX - currentRef.current.nx) * 0.085;
          currentRef.current.ny += (desiredY - currentRef.current.ny) * 0.085;

          const nx = currentRef.current.nx;
          const ny = currentRef.current.ny;

          // Ambient light coordinates (subtle bounded drift)
          const lightX = (50 + nx * 24).toFixed(2);
          const lightY = (42 + ny * 18).toFixed(2);

          // Main card restrained 3D tilt (max ~3.5deg) & translation (max ~6px)
          const cardRx = (-ny * 3.5).toFixed(3);
          const cardRy = (nx * 3.5).toFixed(3);
          const cardTx = (nx * 6).toFixed(2);
          const cardTy = (ny * 5).toFixed(2);

          // Composer independent layered parallax (slightly deeper foreground shift)
          const compRx = (-ny * 2.2).toFixed(3);
          const compRy = (nx * 2.4).toFixed(3);
          const compTx = (nx * 10).toFixed(2);
          const compTy = (ny * 7.5).toFixed(2);

          // Floating provider icons independent subtle parallax
          const iconTx = (nx * 12).toFixed(2);
          const iconTy = (ny * 8).toFixed(2);

          el.style.setProperty("--light-x", `${lightX}%`);
          el.style.setProperty("--light-y", `${lightY}%`);
          el.style.setProperty("--card-rx", `${cardRx}deg`);
          el.style.setProperty("--card-ry", `${cardRy}deg`);
          el.style.setProperty("--card-tx", `${cardTx}px`);
          el.style.setProperty("--card-ty", `${cardTy}px`);
          el.style.setProperty("--comp-rx", `${compRx}deg`);
          el.style.setProperty("--comp-ry", `${compRy}deg`);
          el.style.setProperty("--comp-tx", `${compTx}px`);
          el.style.setProperty("--comp-ty", `${compTy}px`);
          el.style.setProperty("--icon-tx", `${iconTx}px`);
          el.style.setProperty("--icon-ty", `${iconTy}px`);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || reducedMotionRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ry = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = {
      nx: Math.max(-1, Math.min(1, rx)),
      ny: Math.max(-1, Math.min(1, ry)),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    targetRef.current = { nx: 0, ny: 0, active: false };
  };

  return (
    <div
      ref={containerRef}
      data-testid="auth-product-showcase"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={INITIAL_VARS}
      className="relative flex flex-col justify-between overflow-hidden bg-[#09090D] px-6 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16"
    >
      {/* Layered Atmospheric Ambient Lighting (Blue/Teal left + Purple right + subtle Magenta + cursor tracking) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 60% 48% at var(--light-x) var(--light-y), rgba(118, 76, 240, 0.22) 0%, rgba(168, 62, 180, 0.08) 42%, transparent 74%),
            radial-gradient(ellipse 52% 45% at 18% 58%, rgba(45, 168, 196, 0.16) 0%, rgba(30, 110, 148, 0.06) 46%, transparent 76%),
            radial-gradient(ellipse 56% 48% at 84% 28%, rgba(132, 68, 242, 0.20) 0%, rgba(186, 56, 152, 0.07) 48%, transparent 78%)
          `,
        }}
      />

      <div className="hidden lg:block" />

      {/* 3D Perspective Stage */}
      <div
        className="relative z-10 mx-auto my-auto w-full max-w-[490px] py-4"
        style={{ perspective: "1050px" }}
      >
        {/* Main Cursor-Responsive Meeting Preview Card */}
        <div
          data-testid="auth-showcase-card"
          style={{
            transform:
              "rotateX(var(--card-rx)) rotateY(var(--card-ry)) translate3d(var(--card-tx), var(--card-ty), 0)",
            willChange: "transform",
          }}
          className="rounded-[18px] border border-white/[0.11] bg-[#16161B]/95 p-6 pb-16 shadow-[0_26px_74px_rgba(0,0,0,0.65)] sm:p-7 sm:pb-20"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[17px] font-medium text-[#F4F4F6]">Marketing Sync</div>
              <div className="mt-1 text-[12.5px] text-[#8E8E9A]">Jan 15, 11:30 AM</div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-[#9A9AA6]">
              Workspace Preview
            </span>
          </div>

          <div className="mt-6 flex items-center gap-2 text-[13.5px] font-medium">
            <Rocket className="h-4 w-4 text-rose-400" />
            <span className="text-[#E5E5EC]">Priorities:</span>
            <span className="font-mono text-[13px] text-[#8FA8FF]">00:00 - 10:12</span>
          </div>

          <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-[#C4C4CE]">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7A7A88]" />
              <span>Ensure clarity on messaging, target audience, and primary channels</span>
            </li>
            {/* Subtle animated skeleton/progress bars */}
            <li className="flex items-center gap-2.5 pt-1">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525E]" />
              <span className="ff-auth-shimmer h-2.5 w-[76%] rounded-full bg-gradient-to-r from-white/[0.11] via-white/[0.16] to-white/[0.07]" />
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525E]" />
              <span
                className="ff-auth-shimmer h-2.5 w-[56%] rounded-full bg-gradient-to-r from-white/[0.1] via-white/[0.15] to-white/[0.06]"
                style={{ animationDelay: "0.9s" }}
              />
            </li>
          </ul>
        </div>

        {/* Independent Parallax Assistant Composer Card */}
        <div
          data-testid="auth-showcase-composer"
          style={{
            transform:
              "rotateX(var(--comp-rx)) rotateY(var(--comp-ry)) translate3d(var(--comp-tx), var(--comp-ty), 16px)",
            willChange: "transform",
          }}
          className="relative z-10 mx-2 -mt-10 rounded-[16px] border border-white/[0.15] bg-[#1C1B24]/92 p-4 shadow-[0_20px_54px_rgba(0,0,0,0.78)] backdrop-blur-xl sm:mx-3 sm:p-4.5"
        >
          {/* Independently Floating Integration Icons (Decorative Showcase References) */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="flex items-center gap-2"
              style={{
                transform: "translate3d(var(--icon-tx), var(--icon-ty), 0)",
                willChange: "transform",
              }}
            >
              <span
                title="Slack (Illustrative preview)"
                className="ff-auth-float-1 inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-white/[0.11] bg-[#252432] shadow-md transition-colors hover:border-white/25 hover:bg-[#2E2D3E]"
              >
                <SlackIcon className="h-4 w-4" />
              </span>
              <span
                title="Gmail (Illustrative preview)"
                className="ff-auth-float-2 inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-white/[0.11] bg-[#252432] shadow-md transition-colors hover:border-white/25 hover:bg-[#2E2D3E]"
              >
                <GmailIcon className="h-4 w-4" />
              </span>
              <span
                title="Fireflies AI (Illustrative preview)"
                className="ff-auth-float-3 inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-white/[0.11] bg-[#252432] shadow-md transition-colors hover:border-white/25 hover:bg-[#2E2D3E]"
              >
                <FirefliesLogo showWordmark={false} size={16} />
              </span>
            </div>
            <span className="text-[10px] text-[#7E7E8C]">Illustrative preview</span>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-[13.5px] text-[#E2E2EC]">
              <Plus className="h-4 w-4 shrink-0 text-[#8E8E9A]" />
              <span className="truncate">List out all the tasks for the new website.</span>
            </div>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#7C52F6] text-white shadow-md shadow-[#7C52F6]/35"
            >
              <ArrowUp className="h-4 w-4" />
            </span>
          </div>

          {/* Subtle reference-matched bottom illuminated cyan/purple/pink accent line */}
          <div className="mx-auto mt-3.5 h-[1.5px] w-[52%] rounded-full bg-gradient-to-r from-cyan-400/55 via-[#8B5CF6]/75 to-pink-400/45" />
        </div>
      </div>

      {/* Bottom Truthful Capability Showcase (No fabricated customer endorsements or 4.8 ratings) */}
      <div className="relative z-10 mx-auto mt-8 w-full max-w-[490px] border-t border-white/[0.08] pt-6">
        <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9A]">
          Included in this workspace
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CAPABILITY_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[12.5px] text-[#D4D4DE]"
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
