"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TranscriptSegmentOut } from "@/lib/types";

export interface PlaybackSyncState {
  currentTimeMs: number;
  durationMs: number;
  isPlaying: boolean;
  playbackRate: number;
  hasSourceTimestamps: boolean;
  activeSegmentIds: string[];
  primarySegmentId: string | null;
  autoScrollEnabled: boolean;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seekTo: (ms: number) => void;
  skipBy: (deltaMs: number) => void;
  setPlaybackRate: (rate: number) => void;
  pauseAutoScroll: () => void;
  resumeAutoScroll: () => void;
}

/**
 * Deterministic overlapping-interval lookup matching backend domain rules:
 * 1. Find all segments where start_ms <= currentTimeMs < end_ms
 * 2. Primary tie-break: latest start_ms (desc), then lowest sequence_index (asc)
 */
export function resolveActiveSegments(
  segments: TranscriptSegmentOut[],
  currentTimeMs: number,
): { activeSegmentIds: string[]; primarySegmentId: string | null } {
  if (currentTimeMs < 0) return { activeSegmentIds: [], primarySegmentId: null };

  const matches = segments.filter(
    (seg) =>
      seg.has_source_timestamps &&
      ((seg.start_ms <= currentTimeMs && currentTimeMs < seg.end_ms) ||
        (seg.start_ms === seg.end_ms && seg.start_ms === currentTimeMs)),
  );

  if (matches.length === 0) return { activeSegmentIds: [], primarySegmentId: null };

  matches.sort((a, b) => {
    if (b.start_ms !== a.start_ms) return b.start_ms - a.start_ms;
    return a.sequence_index - b.sequence_index;
  });

  return {
    activeSegmentIds: matches.map((m) => m.id),
    primarySegmentId: matches[0]?.id ?? null,
  };
}

export function usePlaybackSync(params: {
  segments: TranscriptSegmentOut[];
  durationMs: number;
  hasSourceTimestamps: boolean;
  initialTimeMs?: number;
}): PlaybackSyncState {
  const { segments, durationMs: rawDuration, hasSourceTimestamps, initialTimeMs = 0 } = params;

  const computedDuration = useMemo(() => {
    const maxSegEnd = segments.reduce((acc, seg) => Math.max(acc, seg.end_ms), 0);
    return Math.max(rawDuration, maxSegEnd);
  }, [rawDuration, segments]);

  const [currentTimeMs, setCurrentTimeMs] = useState<number>(
    hasSourceTimestamps ? Math.max(0, Math.min(initialTimeMs, computedDuration || initialTimeMs)) : 0,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  const lastTickRef = useRef<number | null>(null);
  const rateRef = useRef(playbackRate);
  rateRef.current = playbackRate;

  // Apply initialTimeMs when arriving via deep link ?t=...
  useEffect(() => {
    if (hasSourceTimestamps && initialTimeMs > 0) {
      setCurrentTimeMs(Math.min(initialTimeMs, computedDuration || initialTimeMs));
    }
  }, [hasSourceTimestamps, initialTimeMs, computedDuration]);

  // Pause safely when browser tab becomes hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setIsPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Deterministic virtual playback clock (100ms interval avoids excessive React re-renders)
  useEffect(() => {
    if (!isPlaying || !hasSourceTimestamps || computedDuration <= 0) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const delta = (now - prev) * rateRef.current;

      setCurrentTimeMs((curr) => {
        const next = curr + delta;
        if (next >= computedDuration) {
          setIsPlaying(false);
          return computedDuration;
        }
        return Math.round(next);
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [isPlaying, hasSourceTimestamps, computedDuration]);

  const play = useCallback(() => {
    if (!hasSourceTimestamps || computedDuration <= 0) return;
    setCurrentTimeMs((curr) => (curr >= computedDuration ? 0 : curr));
    setIsPlaying(true);
  }, [hasSourceTimestamps, computedDuration]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const seekTo = useCallback(
    (ms: number) => {
      if (!hasSourceTimestamps) return;
      const clamped = Math.max(0, Math.min(Math.round(ms), computedDuration));
      setCurrentTimeMs(clamped);
    },
    [hasSourceTimestamps, computedDuration],
  );

  const skipBy = useCallback(
    (deltaMs: number) => {
      if (!hasSourceTimestamps) return;
      setCurrentTimeMs((curr) => Math.max(0, Math.min(curr + deltaMs, computedDuration)));
    },
    [hasSourceTimestamps, computedDuration],
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
  }, []);

  const pauseAutoScroll = useCallback(() => setAutoScrollEnabled(false), []);
  const resumeAutoScroll = useCallback(() => setAutoScrollEnabled(true), []);

  const { activeSegmentIds, primarySegmentId } = useMemo(
    () =>
      hasSourceTimestamps
        ? resolveActiveSegments(segments, currentTimeMs)
        : { activeSegmentIds: [], primarySegmentId: null },
    [hasSourceTimestamps, segments, currentTimeMs],
  );

  return {
    currentTimeMs,
    durationMs: computedDuration,
    isPlaying,
    playbackRate,
    hasSourceTimestamps,
    activeSegmentIds,
    primarySegmentId,
    autoScrollEnabled,
    play,
    pause,
    togglePlay,
    seekTo,
    skipBy,
    setPlaybackRate,
    pauseAutoScroll,
    resumeAutoScroll,
  };
}
