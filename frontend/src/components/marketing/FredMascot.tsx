"use client";

interface FredMascotProps {
  variant?: "badge" | "full";
  className?: string;
}

/**
 * Custom vector Fred AI mascot illustration matching the Fireflies-inspired
 * purple companion proportions (badge beside "Meet Fred" and full standing figure in showcase).
 */
export function FredMascot({ variant = "full", className = "" }: FredMascotProps) {
  if (variant === "badge") {
    return (
      <span
        aria-hidden="true"
        className={`relative inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-gradient-to-b from-[#2B1B5A] via-[#1B103D] to-[#120A2A] shadow-[0_8px_24px_rgba(124,82,246,0.45)] sm:h-[54px] sm:w-[54px] lg:h-[60px] lg:w-[60px] ${className}`}
      >
        <svg viewBox="0 0 80 80" className="h-[88%] w-[88%]" fill="none">
          <defs>
            <radialGradient id="fredBadgeHead" cx="45%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#B89BFF" />
              <stop offset="55%" stopColor="#8558F5" />
              <stop offset="100%" stopColor="#562DC2" />
            </radialGradient>
            <linearGradient id="fredBadgeVisor" x1="20" y1="30" x2="60" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1B1633" />
              <stop offset="100%" stopColor="#090714" />
            </linearGradient>
          </defs>
          {/* Antennae */}
          <path d="M29 27 L22 15" stroke="#9B75FF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="21" cy="14" r="4.5" fill="#C4ADFF" />
          <path d="M51 27 L58 15" stroke="#9B75FF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="59" cy="14" r="4.5" fill="#C4ADFF" />
          {/* Body shoulders peeking */}
          <ellipse cx="40" cy="70" rx="20" ry="14" fill="url(#fredBadgeHead)" />
          {/* Head */}
          <rect x="16" y="23" width="48" height="36" rx="18" fill="url(#fredBadgeHead)" />
          {/* Visor */}
          <rect x="22" y="30" width="36" height="22" rx="11" fill="url(#fredBadgeVisor)" />
          {/* Happy eyes */}
          <path d="M30 41 Q33 36 36 41" stroke="#F4F0FF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M44 41 Q47 36 50 41" stroke="#F4F0FF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Smile */}
          <path d="M36 46 Q40 49.5 44 46" stroke="#D7C7FF" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 180 210"
      role="img"
      aria-label="Fred AI Teammate mascot"
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient id="fredFullBody" cx="42%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#C1A6FF" />
          <stop offset="50%" stopColor="#875AF2" />
          <stop offset="100%" stopColor="#4F28B5" />
        </radialGradient>
        <radialGradient id="fredFullHead" cx="42%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#CBB3FF" />
          <stop offset="52%" stopColor="#8A5DF5" />
          <stop offset="100%" stopColor="#512AB8" />
        </radialGradient>
        <linearGradient id="fredFullVisor" x1="50" y1="68" x2="130" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#211A3A" />
          <stop offset="100%" stopColor="#090712" />
        </linearGradient>
        <radialGradient id="fredGroundGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8C5CF8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#8C5CF8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow & purple glow */}
      <ellipse cx="90" cy="194" rx="54" ry="12" fill="url(#fredGroundGlow)" />
      <ellipse cx="90" cy="193" rx="36" ry="6" fill="#0B0418" fillOpacity="0.65" />

      {/* Legs */}
      <rect x="63" y="156" width="22" height="34" rx="11" fill="url(#fredFullBody)" />
      <rect x="95" y="156" width="22" height="34" rx="11" fill="url(#fredFullBody)" />

      {/* Arms on hips */}
      <path
        d="M52 128 C34 134 36 154 56 156"
        stroke="url(#fredFullBody)"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M128 128 C146 134 144 154 124 156"
        stroke="url(#fredFullBody)"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />

      {/* Torso */}
      <rect x="52" y="114" width="76" height="58" rx="28" fill="url(#fredFullBody)" />
      {/* Subtle belly highlight */}
      <ellipse cx="86" cy="134" rx="20" ry="14" fill="#D4C2FF" fillOpacity="0.16" />

      {/* Antennae */}
      <path d="M68 58 L54 32" stroke="#9B74FF" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="52" cy="29" r="9.5" fill="url(#fredFullHead)" />
      <circle cx="49" cy="26" r="3" fill="#EFE8FF" fillOpacity="0.65" />

      <path d="M112 58 L126 32" stroke="#9B74FF" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="128" cy="29" r="9.5" fill="url(#fredFullHead)" />
      <circle cx="125" cy="26" r="3" fill="#EFE8FF" fillOpacity="0.65" />

      {/* Head */}
      <rect x="40" y="52" width="100" height="72" rx="34" fill="url(#fredFullHead)" />
      {/* Visor rim */}
      <rect
        x="51"
        y="66"
        width="78"
        height="46"
        rx="23"
        fill="url(#fredFullVisor)"
        stroke="#B598FF"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {/* Visor reflection */}
      <path
        d="M66 74 Q90 69 114 74"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Happy curved eyes */}
      <path
        d="M68 90 Q74 79 80 90"
        stroke="#F6F3FF"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M100 90 Q106 79 112 90"
        stroke="#F6F3FF"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Warm smile */}
      <path
        d="M82 99 Q90 106 98 99"
        stroke="#E4D9FF"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
