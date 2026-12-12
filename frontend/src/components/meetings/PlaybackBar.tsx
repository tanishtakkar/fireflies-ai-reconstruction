"use client";

import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { formatMs } from "@/lib/formatters";
import type { PlaybackSyncState } from "@/hooks/usePlaybackSync";

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

/**
 * Sticky bottom playback bar with pink/magenta scrubber matching WOnXh... / LLBu1...
 * in 2026 Dark Workspace Theme.
 */
export function PlaybackBar({ playback }: { playback: PlaybackSyncState }) {
  if (!playback.hasSourceTimestamps) {
    return (
      <div className="flex shrink-0 items-center justify-between border-t border-[#1E2028] bg-[#121318] px-4 py-3 text-xs text-amber-300 sm:px-6">
        <span>
          No source timestamps available — timeline playback synchronization is disabled for this
          plain-text transcript.
        </span>
      </div>
    );
  }

  const pct =
    playback.durationMs > 0
      ? Math.min(100, (playback.currentTimeMs / playback.durationMs) * 100)
      : 0;

  return (
    <div className="shrink-0 border-t border-[#1E2028] bg-[#121318] px-4 py-2.5 sm:px-6">
      {/* Pink/Magenta Scrubber */}
      <div className="relative flex items-center">
        <input
          type="range"
          min={0}
          max={Math.max(1, playback.durationMs)}
          value={playback.currentTimeMs}
          onChange={(e) => playback.seekTo(Number(e.target.value))}
          aria-label="Meeting playback timeline"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#242632] accent-[#EC4899]"
          style={{
            background: `linear-gradient(to right, #EC4899 0%, #EC4899 ${pct}%, #242632 ${pct}%, #242632 100%)`,
          }}
        />
      </div>

      {/* Controls Row */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-mono text-[11px] text-[#D1D5DB]">
          {formatMs(playback.currentTimeMs)}{" "}
          <span className="text-[#6B7280]">/ {formatMs(playback.durationMs)}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const idx = SPEEDS.indexOf(playback.playbackRate);
              const next = SPEEDS[(idx + 1) % SPEEDS.length] ?? 1;
              playback.setPlaybackRate(next);
            }}
            className="rounded-md border border-[#2A2C38] bg-[#181922] px-2 py-1 text-[11px] font-semibold text-violet-300 hover:text-white"
          >
            {playback.playbackRate}x
          </button>

          <button
            type="button"
            onClick={() => playback.skipBy(-5000)}
            aria-label="Skip backward 5 seconds"
            className="inline-flex items-center gap-0.5 rounded-lg p-1.5 text-[#D1D5DB] hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="text-[10px]">5</span>
          </button>

          <button
            type="button"
            onClick={playback.togglePlay}
            aria-label={playback.isPlaying ? "Pause simulated playback" : "Play simulated playback"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#EC4899] text-white shadow-lg transition-transform hover:scale-105"
          >
            {playback.isPlaying ? (
              <Pause className="h-4 w-4 fill-white" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => playback.skipBy(15000)}
            aria-label="Skip forward 15 seconds"
            className="inline-flex items-center gap-0.5 rounded-lg p-1.5 text-[#D1D5DB] hover:bg-white/10 hover:text-white"
          >
            <RotateCw className="h-4 w-4" />
            <span className="text-[10px]">15</span>
          </button>
        </div>

        <span className="hidden rounded-full border border-[#262834] bg-[#181922] px-2.5 py-0.5 text-[10px] text-[#9CA3AF] sm:inline">
          Simulated Playback Clock
        </span>
      </div>
    </div>
  );
}
