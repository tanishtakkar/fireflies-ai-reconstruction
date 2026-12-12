"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Restrained, dismissible workspace announcement bar (no invented seasonal promos).
 */
export function PromoTopBar() {
  const { state, hydrated, updateState } = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const visible = hydrated && !state.promoBannerDismissed;

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="relative z-30 overflow-hidden border-b border-[#241E3A] bg-[#161226]"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 px-10 py-1.5 text-center text-[12px] text-[#E5E5E5]">
            <Sparkles className="h-3.5 w-3.5 text-[#9B7BF7]" />
            <span className="font-medium text-[#F2F2F2]">Free Forever Workspace</span>
            <span className="hidden text-white/25 sm:inline">·</span>
            <span className="text-[#B8B8C2]">
              Full transcripts, SQLite FTS5 search, and AI Skills unlocked locally
            </span>
            <Link
              href="/plan"
              className="inline-flex items-center gap-1 font-medium text-[#A88BFF] transition-colors hover:text-white"
            >
              <span>View Plans</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                promoBannerDismissed: true,
              }))
            }
            aria-label="Dismiss workspace announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#8A8A8A] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
