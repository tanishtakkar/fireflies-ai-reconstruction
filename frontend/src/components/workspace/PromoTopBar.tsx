"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Top promotional banner matching download (8).png.
 * Clicking "Subscribe Now ->" opens the informational-only Upgrade modal (zero payment fields).
 */
export function PromoTopBar() {
  const { state, hydrated, updateState, setUpgradeModalOpen } = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const visible = hydrated && !state.promoBannerDismissed;

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          className="relative z-30 overflow-hidden border-b border-violet-500/20 bg-gradient-to-r from-[#120D24] via-[#211347] to-[#120D24]"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 px-10 py-2 text-center text-xs text-white">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-violet-500/30 text-[10px]">
              ✦
            </span>
            <span className="font-bold tracking-wider text-white">BLACK FRIDAY</span>
            <span className="hidden text-white/30 sm:inline">|</span>
            <span className="text-[#E5E7EB]">Your all-in-one AI teammate</span>
            <span className="rounded bg-[#7C4DFF] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
              FLAT 30% OFF
            </span>
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className="inline-flex items-center gap-1 font-medium text-violet-300 transition-colors hover:text-white"
            >
              <span>Subscribe Now</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                promoBannerDismissed: true,
              }))
            }
            aria-label="Dismiss promotional announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
