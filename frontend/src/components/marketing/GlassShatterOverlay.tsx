"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { RotateCcw } from "lucide-react";

export type ShatterStage = "glass" | "impact" | "fracture" | "shatter" | "revealed";

interface Point {
  x: number;
  y: number;
}

interface GlassShard {
  id: number;
  points: string;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  rotZ: number;
  scale: number;
  delayMs: number;
  durationMs: number;
  gradientId: string;
  ring: "inner" | "mid" | "outer";
}

const VIEW_W = 1000;
const VIEW_H = 560;
const IMPACT_X = 500;
const IMPACT_Y = 275;

/**
 * Deterministic radial ray intersection with the 1000x560 bounding rectangle.
 */
function intersectRect(angleRad: number): Point {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const candidates: number[] = [];
  if (cos > 1e-6) candidates.push((VIEW_W - IMPACT_X) / cos);
  if (cos < -1e-6) candidates.push((0 - IMPACT_X) / cos);
  if (sin > 1e-6) candidates.push((VIEW_H - IMPACT_Y) / sin);
  if (sin < -1e-6) candidates.push((0 - IMPACT_Y) / sin);
  const t = Math.min(...candidates.filter((v) => v > 0));
  return {
    x: Number((IMPACT_X + cos * t).toFixed(1)),
    y: Number((IMPACT_Y + sin * t).toFixed(1)),
  };
}

/**
 * Generates 30 deterministic, gapless, irregular polygonal glass shards
 * (10 small inner triangles around impact + 10 mid-ring quads + 10 outer-edge quads)
 * plus branching SVG fracture crack lines.
 */
function buildDeterministicFracture(): {
  shards: GlassShard[];
  radialCracks: string[];
  ringCracks: string[];
} {
  // 10 irregularly spaced radial spoke angles (deterministic, organic broken-glass rhythm)
  const baseAnglesDeg = [-164, -128, -94, -56, -21, 14, 48, 86, 124, 159];
  const innerRadii = [76, 94, 68, 88, 72, 92, 74, 86, 70, 90];
  const midRadii = [215, 245, 195, 240, 220, 250, 205, 235, 210, 242];

  const angles = baseAnglesDeg.map((d) => (d * Math.PI) / 180);
  const innerPts: Point[] = [];
  const midPts: Point[] = [];
  const outerPts: Point[] = [];

  for (let i = 0; i < angles.length; i++) {
    const a = angles[i]!;
    const aMid = a + (i % 2 === 0 ? 0.065 : -0.055);
    const ri = innerRadii[i]!;
    const rm = midRadii[i]!;

    innerPts.push({
      x: Number((IMPACT_X + Math.cos(a) * ri).toFixed(1)),
      y: Number((IMPACT_Y + Math.sin(a) * ri * 0.78).toFixed(1)),
    });
    midPts.push({
      x: Number((IMPACT_X + Math.cos(aMid) * rm).toFixed(1)),
      y: Number((IMPACT_Y + Math.sin(aMid) * rm * 0.72).toFixed(1)),
    });
    outerPts.push(intersectRect(a));
  }

  const gradIds = ["ff-shard-g1", "ff-shard-g2", "ff-shard-g3", "ff-shard-g4"];
  const shards: GlassShard[] = [];
  let idCounter = 0;

  const pushShard = (pts: Point[], ring: "inner" | "mid" | "outer", idx: number) => {
    const cx = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
    const cy = pts.reduce((acc, p) => acc + p.y, 0) / pts.length;
    const dx = cx - IMPACT_X;
    const dy = cy - IMPACT_Y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    // Inner shards travel briskly with tighter spin; outer shards sweep wide with heavier rotation
    const travel =
      ring === "inner"
        ? 110 + (idx % 3) * 28
        : ring === "mid"
          ? 170 + (idx % 4) * 32
          : 230 + (idx % 3) * 42;
    const sign = idx % 2 === 0 ? 1 : -1;
    const rotZ =
      sign *
      (ring === "inner"
        ? 22 + (idx % 4) * 8
        : ring === "mid"
          ? 16 + (idx % 3) * 7
          : 12 + (idx % 4) * 5);

    shards.push({
      id: idCounter++,
      points: pts.map((p) => `${p.x},${p.y}`).join(" "),
      cx: Number(cx.toFixed(1)),
      cy: Number(cy.toFixed(1)),
      tx: Number((ux * travel).toFixed(1)),
      ty: Number((uy * travel + (ring === "outer" ? 24 : 10)).toFixed(1)),
      rotZ,
      scale: ring === "inner" ? 0.82 : ring === "mid" ? 0.88 : 0.92,
      delayMs:
        ring === "inner"
          ? (idx % 4) * 18
          : ring === "mid"
            ? 45 + (idx % 5) * 16
            : 85 + (idx % 5) * 20,
      durationMs:
        ring === "inner" ? 720 : ring === "mid" ? 820 : 900,
      gradientId: gradIds[(idx + (ring === "mid" ? 1 : ring === "outer" ? 2 : 0)) % gradIds.length]!,
      ring,
    });
  };

  const count = angles.length;
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    // 1. Inner central triangles
    pushShard([{ x: IMPACT_X, y: IMPACT_Y }, innerPts[i]!, innerPts[next]!], "inner", i);
    // 2. Mid-ring irregular quads
    pushShard([innerPts[i]!, midPts[i]!, midPts[next]!, innerPts[next]!], "mid", i);
    // 3. Outer-edge irregular polygons (including corner vertices when crossing a rectangle corner)
    const o1 = outerPts[i]!;
    const o2 = outerPts[next]!;
    const poly: Point[] = [midPts[i]!, o1];
    const corners: Point[] = [
      { x: 0, y: 0 },
      { x: VIEW_W, y: 0 },
      { x: VIEW_W, y: VIEW_H },
      { x: 0, y: VIEW_H },
    ];
    const a1 = angles[i]!;
    const a2 = next === 0 ? angles[0]! + Math.PI * 2 : angles[next]!;
    for (const c of corners) {
      let ca = Math.atan2(c.y - IMPACT_Y, c.x - IMPACT_X);
      if (ca < a1 - 0.001) ca += Math.PI * 2;
      if (ca > a1 + 0.001 && ca < a2 - 0.001) {
        poly.push(c);
      }
    }
    poly.push(o2, midPts[next]!);
    pushShard(poly, "outer", i);
  }

  const radialCracks = angles.map(
    (_, i) =>
      `M ${IMPACT_X} ${IMPACT_Y} L ${innerPts[i]!.x} ${innerPts[i]!.y} L ${midPts[i]!.x} ${midPts[i]!.y} L ${outerPts[i]!.x} ${outerPts[i]!.y}`,
  );

  const ringCracks = [
    `M ${innerPts.map((p) => `${p.x} ${p.y}`).join(" L ")} Z`,
    `M ${midPts.map((p) => `${p.x} ${p.y}`).join(" L ")} Z`,
  ];

  return { shards, radialCracks, ringCracks };
}

export function GlassShatterOverlay() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const [stage, setStage] = useState<ShatterStage>("glass");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 45, rx: 0, ry: 0 });
  const [finePointer, setFinePointer] = useState(false);

  const fracture = useMemo(() => buildDeterministicFracture(), []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const runSequence = useCallback(
    (isReduced: boolean) => {
      clearTimers();
      if (isReduced) {
        setStage("revealed");
        return;
      }
      setStage("impact");
      timersRef.current.push(
        window.setTimeout(() => setStage("fracture"), 170),
        window.setTimeout(() => setStage("shatter"), 360),
        window.setTimeout(() => setStage("revealed"), 1320),
      );
    },
    [clearTimers],
  );

  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqFine = window.matchMedia("(pointer: fine)");
    setReducedMotion(mqReduce.matches);
    setFinePointer(mqFine.matches);

    // Optional deterministic stage lock for visual inspection (?shatterStage=glass|impact|fracture|shatter|revealed)
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("shatterStage") as ShatterStage | null;
    if (forced && ["glass", "impact", "fracture", "shatter", "revealed"].includes(forced)) {
      triggeredRef.current = true;
      setStage(forced);
      return () => clearTimers();
    }

    const node = containerRef.current;
    if (!node) return () => clearTimers();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting || triggeredRef.current) return;
        triggeredRef.current = true;
        observer.disconnect();
        const delayId = window.setTimeout(() => {
          runSequence(mqReduce.matches);
        }, 420);
        timersRef.current.push(delayId);
      },
      { threshold: 0.35 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, [clearTimers, runSequence]);

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!finePointer || reducedMotion || stage !== "glass") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setPointer({
      x: Math.round(nx * 100),
      y: Math.round(ny * 100),
      rx: Number(((0.5 - ny) * 4).toFixed(2)),
      ry: Number(((nx - 0.5) * 4).toFixed(2)),
    });
  };

  const handleReplay = () => {
    triggeredRef.current = true;
    setStage("glass");
    clearTimers();
    timersRef.current.push(
      window.setTimeout(() => runSequence(reducedMotion), 140),
    );
  };

  const isRevealed = stage === "revealed";
  const showCracks = stage === "impact" || stage === "fracture";
  const isShattering = stage === "shatter";

  return (
    <div
      ref={containerRef}
      data-testid="hero-glass-shatter"
      data-shatter-state={stage}
      onMouseMove={handlePointerMove}
      onMouseLeave={() => setPointer({ x: 50, y: 45, rx: 0, ry: 0 })}
      className={`absolute inset-0 z-20 overflow-hidden rounded-[22px] ${
        isRevealed ? "pointer-events-none" : ""
      }`}
    >
      {/* Reduced-Motion Clean Opacity Dissolve */}
      {reducedMotion ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-[#1B123A]/40 backdrop-blur-[3px] transition-opacity duration-300 ${
            isRevealed ? "opacity-0" : "opacity-100"
          }`}
        />
      ) : (
        !isRevealed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform:
                stage === "glass"
                  ? `perspective(1000px) rotateX(${pointer.rx}deg) rotateY(${pointer.ry}deg)`
                  : "none",
            }}
          >
            {/* Pre-shatter frosted glass sheet & pointer-responsive specular reflection */}
            {!isShattering && (
              <div
                className="absolute inset-0 border border-white/25 backdrop-blur-[3.5px] transition-opacity duration-200"
                style={{
                  background: `radial-gradient(52% 48% at ${pointer.x}% ${pointer.y}%, rgba(255,255,255,0.22) 0%, rgba(167,139,250,0.14) 38%, rgba(59,130,246,0.08) 70%, rgba(15,8,34,0.18) 100%)`,
                }}
              />
            )}

            {/* Central Impact Flash & Expanding Shockwave Ring */}
            {stage === "impact" && (
              <>
                <div
                  className="ff-impact-flash absolute left-1/2 top-[49%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(196,181,253,0.55) 36%, rgba(112,69,234,0) 72%)",
                  }}
                />
                <div className="ff-impact-ripple absolute left-1/2 top-[49%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/75" />
              </>
            )}

            {/* Deterministic 30-Shard SVG Fracture & Dispersal Layer */}
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="ff-shard-g1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                  <stop offset="45%" stopColor="rgba(167,139,250,0.18)" />
                  <stop offset="100%" stopColor="rgba(37,99,235,0.12)" />
                </linearGradient>
                <linearGradient id="ff-shard-g2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(224,231,255,0.30)" />
                  <stop offset="55%" stopColor="rgba(139,92,246,0.16)" />
                  <stop offset="100%" stopColor="rgba(192,38,211,0.14)" />
                </linearGradient>
                <linearGradient id="ff-shard-g3" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(196,181,253,0.26)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.20)" />
                  <stop offset="100%" stopColor="rgba(59,130,246,0.14)" />
                </linearGradient>
                <linearGradient id="ff-shard-g4" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                  <stop offset="60%" stopColor="rgba(124,58,237,0.15)" />
                  <stop offset="100%" stopColor="rgba(236,72,153,0.12)" />
                </linearGradient>
              </defs>

              {/* 30 Individual Irregular Glass Shards */}
              <g data-testid="glass-shards-group">
                {fracture.shards.map((shard) => {
                  const slightSplit = stage === "fracture";
                  const tx = isShattering ? shard.tx : slightSplit ? shard.tx * 0.035 : 0;
                  const ty = isShattering ? shard.ty : slightSplit ? shard.ty * 0.035 : 0;
                  const rot = isShattering ? shard.rotZ : slightSplit ? shard.rotZ * 0.06 : 0;
                  const scale = isShattering ? shard.scale : 1;

                  return (
                    <polygon
                      key={shard.id}
                      data-testid="glass-shard"
                      points={shard.points}
                      fill={`url(#${shard.gradientId})`}
                      stroke={
                        stage === "glass"
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(255,255,255,0.58)"
                      }
                      strokeWidth={stage === "glass" ? 0.5 : 1.15}
                      style={{
                        transformOrigin: `${shard.cx}px ${shard.cy}px`,
                        transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                        opacity: isShattering ? 0 : 1,
                        transitionProperty: "transform, opacity, stroke",
                        transitionDuration: isShattering
                          ? `${shard.durationMs}ms`
                          : "180ms",
                        transitionDelay: isShattering ? `${shard.delayMs}ms` : "0ms",
                        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />
                  );
                })}
              </g>

              {/* Radial & Concentric Spiderweb Crack Lines */}
              {showCracks && (
                <g data-testid="glass-crack-lines" fill="none" strokeLinecap="round">
                  {fracture.radialCracks.map((d, i) => (
                    <path
                      key={`r-${i}`}
                      d={d}
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth={i % 2 === 0 ? 1.6 : 1.15}
                      className="ff-crack-line"
                    />
                  ))}
                  {stage === "fracture" &&
                    fracture.ringCracks.map((d, i) => (
                      <path
                        key={`c-${i}`}
                        d={d}
                        stroke="rgba(221,214,254,0.78)"
                        strokeWidth={1.1}
                        className="ff-crack-line"
                      />
                    ))}
                </g>
              )}
            </svg>
          </div>
        )
      )}

      {/* Discreet Post-Reveal Replay Control (Bottom-Right Corner) */}
      {isRevealed && !reducedMotion && (
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay glass shatter reveal"
          className="pointer-events-auto absolute bottom-3 right-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white/70 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-black/80 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay</span>
        </button>
      )}
    </div>
  );
}
