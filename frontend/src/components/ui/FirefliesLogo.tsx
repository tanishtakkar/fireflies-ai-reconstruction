import Image from "next/image";
import { cn } from "@/lib/utils";

interface FirefliesLogoProps {
  showWordmark?: boolean;
  wordmarkClassName?: string;
  size?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Official application brand mark rendered from the canonical WebP asset
 * (`frontend/public/brand/brand-mark.webp`) with preserved proportions and dark framing.
 */
export function FirefliesLogo({
  showWordmark = true,
  wordmarkClassName,
  size = 24,
  className,
  priority = false,
}: FirefliesLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        style={{ width: size, height: size }}
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#0E0B22] ring-1 ring-white/10"
      >
        <Image
          src="/brand/brand-mark.webp"
          alt="Fireflies brand mark"
          width={size}
          height={size}
          priority={priority}
          className="h-full w-full object-contain"
        />
      </span>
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
