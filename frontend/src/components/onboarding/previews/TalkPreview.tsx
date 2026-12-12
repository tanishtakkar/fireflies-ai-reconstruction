"use client";

import { Mic, Sparkles } from "lucide-react";

export function TalkPreview() {
  const bars = [22, 42, 65, 34, 78, 52, 90, 46, 68, 38, 56, 28];
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-pink-500/30 bg-[#17161E] p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500/20 text-pink-400">
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Fireflies Talk</div>
            <div className="text-[11px] text-[#9CA3AF]">Voice-to-text dictation</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-pink-300">
          <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
          Listening
        </span>
      </div>

      {/* Waveform */}
      <div className="mt-5 flex h-14 items-center justify-center gap-1.5 rounded-xl bg-[#101116] px-4">
        {bars.map((h, idx) => (
          <span
            key={idx}
            className="w-1.5 rounded-full bg-gradient-to-t from-pink-500 to-violet-400"
            style={{ height: `${Math.round(h * 0.45)}px` }}
          />
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-[#252734] bg-[#121318] p-3.5 text-xs leading-relaxed text-[#E5E7EB]">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-violet-300">
          <Sparkles className="h-3 w-3" />
          Live Dictated Draft
        </div>
        &ldquo;Hi team, thanks for joining the sprint review. I&apos;ve attached the Q3 launch
        checklist and assigned the API tasks for Thursday.&rdquo;
      </div>
    </div>
  );
}
