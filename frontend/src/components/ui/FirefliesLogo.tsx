import { cn } from "@/lib/utils";

interface FirefliesLogoProps {
  showWordmark?: boolean;
  wordmarkClassName?: string;
  size?: number;
  className?: string;
}

/**
 * Geometric 4-quadrant Fireflies.ai pink/magenta F emblem.
 */
export function FirefliesLogo({
  showWordmark = true,
  wordmarkClassName,
  size = 24,
  className,
}: FirefliesLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ff-logo-grad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="48%" stopColor="#E11D8F" />
            <stop offset="100%" stopColor="#F43F8E" />
          </linearGradient>
        </defs>
        {/* Top-left square */}
        <rect x="4" y="4" width="9.5" height="9.5" rx="1.2" fill="url(#ff-logo-grad)" opacity="0.92" />
        {/* Top-right rounded arm */}
        <path d="M15.5 4H22.5C25.5376 4 28 6.46243 28 9.5V13.5H15.5V4Z" fill="url(#ff-logo-grad)" />
        {/* Bottom-left rounded stem */}
        <path d="M4 15.5H13.5V28H9.5C6.46243 28 4 25.5376 4 22.5V15.5Z" fill="url(#ff-logo-grad)" />
        {/* Middle-right square */}
        <rect x="15.5" y="15.5" width="8.5" height="8.5" rx="1.2" fill="#EC4899" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "text-[15px] font-semibold tracking-tight text-white",
            wordmarkClassName,
          )}
        >
          fireflies.ai
        </span>
      )}
    </span>
  );
}
