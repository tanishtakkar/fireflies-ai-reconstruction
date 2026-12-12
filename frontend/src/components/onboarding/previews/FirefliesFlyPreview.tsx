"use client";

import { Smartphone, Sparkles, Volume2 } from "lucide-react";

/**
 * Contextual preview for Fireflies Fly (9th card in download.png 3x3 grid).
 */
export function FirefliesFlyPreview() {
  return (
    <div className="w-full max-w-[320px] rounded-[26px] border border-amber-500/35 bg-[#161519] p-4 shadow-2xl">
      <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[#2E2D36]" />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
            <Smartphone className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold text-white">Fireflies Fly</div>
            <div className="text-[10px] text-[#9CA3AF]">In-person &amp; mobile capture</div>
          </div>
        </div>
        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
          02:18
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-[#26252F] bg-[#101014] p-3 text-xs text-[#E5E7EB]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-amber-300">
          <Volume2 className="h-3 w-3" />
          Coffee Sync · Voice Memo
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#D1D5DB]">
          &ldquo;Remember to move the onboarding checklist to the bottom-right pill and sync the
          release notes before Monday.&rdquo;
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-violet-500/15 px-3 py-2 text-[11px] text-violet-200">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
          Auto-synced to Workspace
        </span>
        <span className="font-semibold text-white">Ready</span>
      </div>
    </div>
  );
}
