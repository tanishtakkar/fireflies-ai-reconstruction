"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Bottom "Meet your Personal Assistant" dismissible banner matching download (8).png.
 */
export function PersonalAssistantBanner() {
  const { state, hydrated, updateState } = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const visible = hydrated && !state.assistantBannerDismissed;

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          className="w-full max-w-[640px] rounded-2xl border border-violet-500/25 bg-gradient-to-r from-[#17132E] via-[#1C163B] to-[#17132E] px-5 py-3.5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Meet your Personal Assistant
                </div>
                <div className="text-xs text-[#9CA3AF]">
                  Stay ahead with daily briefs, meeting prep and tasks.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/settings"
                className="text-xs font-semibold text-violet-300 transition-colors hover:text-white"
              >
                Manage
              </Link>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    assistantBannerDismissed: true,
                  }))
                }
                aria-label="Dismiss Personal Assistant banner"
                className="rounded p-1 text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
