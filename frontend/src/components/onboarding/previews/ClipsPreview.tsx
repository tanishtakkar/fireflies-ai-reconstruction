"use client";

import { Play, Scissors, Share2 } from "lucide-react";

export function ClipsPreview() {
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-emerald-500/30 bg-[#141819] p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
            <Scissors className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Soundbite Clips</div>
            <div className="text-[11px] text-[#9CA3AF]">00:42 highlight · Customer Feedback</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-white">
          <Share2 className="h-3 w-3" />
          Share
        </span>
      </div>

      {/* Simulated Video Highlight Box */}
      <div className="mt-4 flex h-24 items-center justify-center rounded-xl border border-[#232B2C] bg-gradient-to-br from-[#1B2428] to-[#111418]">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-black shadow-lg">
          <Play className="ml-0.5 h-4 w-4 fill-black" />
        </div>
      </div>

      {/* Trim Range Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] text-[#9CA3AF]">
          <span>04:12</span>
          <span className="font-medium text-emerald-300">Selected Highlight (42s)</span>
          <span>04:54</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full rounded-full bg-[#22262C] p-0.5">
          <div className="ml-[24%] h-full w-[42%] rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" />
        </div>
      </div>
    </div>
  );
}
