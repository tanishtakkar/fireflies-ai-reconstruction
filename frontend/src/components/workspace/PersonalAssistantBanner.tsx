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
          className="w-full max-w-[600px] rounded-xl border border-[#282044] bg-[#19142B] px-4 py-3 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7045EA]/20 text-[#A88BFF]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[13.5px] font-medium text-[#F2F2F2]">
                  Meet your Personal Assistant
                </div>
                <div className="text-[12px] text-[#A0A0A0]">
                  Daily briefs, meeting prep and follow-ups in one place.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/settings"
                className="text-[12.5px] font-medium text-[#A88BFF] transition-colors hover:text-white"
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
                className="rounded p-1 text-[#8A8A8A] transition-colors hover:bg-white/10 hover:text-white"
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
