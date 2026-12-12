"use client";

import { Hash } from "lucide-react";
import { SlackIcon } from "@/components/ui/BrandIcons";

/**
 * Inspired by supplementary reference B8_w6... (dark Slack Assistant toggle card on violet backdrop).
 */
export function SlackAssistantPreview() {
  return (
    <div className="w-full max-w-[360px] space-y-3">
      <div className="rounded-2xl bg-gradient-to-br from-[#3B178A] via-[#4C1D95] to-[#2E1065] p-4 shadow-xl">
        <div className="rounded-xl border border-white/10 bg-[#17181E] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#232530]">
                <SlackIcon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-semibold text-white">Slack Assistant</div>
                <div className="text-xs text-[#9CA3AF]">Fireflies</div>
              </div>
            </div>
            <span className="inline-flex h-5 w-9 items-center justify-end rounded-full bg-[#7C5CFF] p-0.5">
              <span className="h-4 w-4 rounded-full bg-white" />
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
            Summarize threads, draft follow-ups, emails, and more all inside Slack.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#232630] bg-[#15161C] p-3.5 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <Hash className="h-3.5 w-3.5 text-violet-400" />
          <span>deals</span>
          <span className="ml-auto text-[10px] text-[#6B7280]">Just now</span>
        </div>
        <p className="mt-1.5 text-[#D1D5DB]">
          <span className="font-semibold text-violet-300">@Fred</span> posted 4 action items from{" "}
          <span className="font-medium text-white">Acme Kickoff Call</span>.
        </p>
      </div>
    </div>
  );
}
