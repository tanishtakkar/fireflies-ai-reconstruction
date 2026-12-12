"use client";

import { Radio, Sparkles } from "lucide-react";
import { GoogleMeetIcon, ZoomIcon } from "@/components/ui/BrandIcons";

export function FredBotsPreview() {
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-sky-500/30 bg-[#141720] p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">Fred Meeting Bots</div>
          <div className="text-[11px] text-[#9CA3AF]">Auto-joins scheduled web conferences</div>
        </div>
        <div className="flex items-center gap-1.5">
          <ZoomIcon className="h-4 w-4" />
          <GoogleMeetIcon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-sky-500/25 bg-[#10131C] p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-white">Fred.ai Notetaker</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-300">
            <Radio className="h-3 w-3" />
            In Call · 14:22
          </span>
        </div>
        <div className="mt-3 space-y-2 text-[11px] text-[#D1D5DB]">
          <div className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
            <span>Speaker diarization</span>
            <span className="text-emerald-400">3 speakers</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-violet-400" />
              Live action extraction
            </span>
            <span className="text-violet-300">4 detected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
