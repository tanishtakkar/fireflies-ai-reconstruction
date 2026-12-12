import { cn } from "@/lib/utils";

export type FredPose = "standing" | "peeking" | "laptop" | "headset";

interface FredMascotProps {
  pose?: FredPose;
  className?: string;
}

/**
 * Custom vector Fred mascot matching the purple rounded visor-bot across
 * download.png, download (2).png, download (3).png, download (4).png, and download (7).png.
 */
export function FredMascot({ pose = "standing", className }: FredMascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-label="Fred AI Assistant mascot"
      className={cn("select-none drop-shadow-[0_12px_24px_rgba(124,58,237,0.35)]", className)}
    >
      <defs>
        <radialGradient id="fred-body" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#B794F4" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </radialGradient>
        <linearGradient id="fred-visor" x1="25" y1="36" x2="95" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#18181B" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
      </defs>

      {/* Antennae */}
      <line x1="44" y1="26" x2="36" y2="12" stroke="#9F7AEA" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="35" cy="11" r="5" fill="#C4B5FD" />
      <line x1="76" y1="26" x2="84" y2="12" stroke="#9F7AEA" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="85" cy="11" r="5" fill="#C4B5FD" />

      {/* Headset band for Step 5 */}
      {pose === "headset" && (
        <>
          <path d="M24 52C24 28 40 20 60 20C80 20 96 28 96 52" stroke="#312E81" strokeWidth="5" fill="none" />
          <rect x="18" y="44" width="10" height="18" rx="5" fill="#4C1D95" />
          <rect x="92" y="44" width="10" height="18" rx="5" fill="#4C1D95" />
          <path d="M96 58C96 67 86 72 74 71" stroke="#4C1D95" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {/* Head */}
      <rect x="24" y="24" width="72" height="54" rx="27" fill="url(#fred-body)" />

      {/* Visor */}
      <rect x="33" y="34" width="54" height="34" rx="17" fill="url(#fred-visor)" stroke="#4C1D95" strokeWidth="2" />

      {/* Happy Eyes */}
      <path d="M44 50C45.5 45.5 51.5 45.5 53 50" stroke="#F9FAFB" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M67 50C68.5 45.5 74.5 45.5 76 50" stroke="#F9FAFB" strokeWidth="3.2" strokeLinecap="round" />

      {/* Smile */}
      <path d="M55 57.5C57.5 60.5 62.5 60.5 65 57.5" stroke="#E9D5FF" strokeWidth="2.6" strokeLinecap="round" />

      {/* Pose-specific body */}
      {pose === "peeking" ? (
        <>
          <ellipse cx="36" cy="78" rx="11" ry="6.5" fill="#9F7AEA" />
          <ellipse cx="84" cy="78" rx="11" ry="6.5" fill="#9F7AEA" />
        </>
      ) : (
        <>
          {/* Torso */}
          <rect x="38" y="74" width="44" height="32" rx="16" fill="url(#fred-body)" />
          {/* Arms */}
          <ellipse cx="31" cy="86" rx="10" ry="7" transform="rotate(-24 31 86)" fill="#9F7AEA" />
          <ellipse cx="89" cy="86" rx="10" ry="7" transform="rotate(24 89 86)" fill="#9F7AEA" />
          {/* Feet */}
          <ellipse cx="48" cy="108" rx="9" ry="6" fill="#7C3AED" />
          <ellipse cx="72" cy="108" rx="9" ry="6" fill="#7C3AED" />
        </>
      )}

      {/* Laptop for Step 3 */}
      {pose === "laptop" && (
        <g transform="translate(18, 76)">
          <rect x="4" y="4" width="38" height="24" rx="3" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.5" />
          <rect x="0" y="26" width="48" height="5" rx="2.5" fill="#D1D5DB" />
        </g>
      )}
    </svg>
  );
}
