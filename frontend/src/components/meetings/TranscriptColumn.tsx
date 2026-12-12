"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Search,
  X,
} from "lucide-react";
import { usePatchTranscript } from "@/hooks/useMeetingsApi";
import { ApiClientError } from "@/lib/api-client";
import {
  formatMs,
  speakerBadgeClass,
  speakerInitials,
  splitHighlightTokens,
} from "@/lib/formatters";
import type { TranscriptSegmentOut } from "@/lib/types";

interface TranscriptColumnProps {
  meetingId: string;
  segments: TranscriptSegmentOut[];
  hasSourceTimestamps: boolean;
  activeSegmentIds: string[];
  primarySegmentId: string | null;
  autoScrollEnabled: boolean;
  onPauseAutoScroll: () => void;
  onResumeAutoScroll: () => void;
  onSeekTo: (ms: number) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  selectedSpeaker: string | null;
  onRefreshTranscript: () => void;
}

export function TranscriptColumn({
  meetingId,
  segments,
  hasSourceTimestamps,
  activeSegmentIds,
  primarySegmentId,
  autoScrollEnabled,
  onPauseAutoScroll,
  onResumeAutoScroll,
  onSeekTo,
  searchQuery,
  onSearchQueryChange,
  selectedSpeaker,
  onRefreshTranscript,
}: TranscriptColumnProps) {
  const patchTranscript = usePatchTranscript(meetingId);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const programmaticScrollRef = useRef(false);

  const [matchCursor, setMatchCursor] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSpeaker, setDraftSpeaker] = useState("");
  const [draftText, setDraftText] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isConflict, setIsConflict] = useState(false);

  const visibleSegments = useMemo(() => {
    if (!selectedSpeaker) return segments;
    return segments.filter((s) => s.speaker_label === selectedSpeaker);
  }, [segments, selectedSpeaker]);

  const matchingIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return visibleSegments
      .filter(
        (s) =>
          s.text.toLowerCase().includes(q) || s.speaker_label.toLowerCase().includes(q),
      )
      .map((s) => s.id);
  }, [visibleSegments, searchQuery]);

  // Auto-scroll to primary active segment when autoScrollEnabled
  useEffect(() => {
    if (!autoScrollEnabled || !primarySegmentId) return;
    const node = rowRefs.current.get(primarySegmentId);
    if (!node) return;
    programmaticScrollRef.current = true;
    node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    const t = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 350);
    return () => window.clearTimeout(t);
  }, [primarySegmentId, autoScrollEnabled]);

  const jumpToMatch = (nextIdx: number) => {
    if (matchingIds.length === 0) return;
    const wrapped = (nextIdx + matchingIds.length) % matchingIds.length;
    setMatchCursor(wrapped);
    const id = matchingIds[wrapped];
    if (id) {
      rowRefs.current.get(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const beginEdit = (seg: TranscriptSegmentOut) => {
    setEditingId(seg.id);
    setDraftSpeaker(seg.speaker_label);
    setDraftText(seg.text);
    setEditError(null);
    setIsConflict(false);
  };

  const saveEdit = async (seg: TranscriptSegmentOut) => {
    setEditError(null);
    setIsConflict(false);
    try {
      await patchTranscript.mutateAsync({
        segments: [
          {
            id: seg.id,
            expected_version: seg.version,
            speaker_label: draftSpeaker.trim(),
            text: draftText.trim(),
          },
        ],
      });
      setEditingId(null);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setEditError(err.message);
        if (err.status === 409) setIsConflict(true);
      } else {
        setEditError("Failed to save transcript edit.");
      }
    }
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#0E0F14]">
      {/* Column 3 Header: Transcript Search & Match Navigation */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#1E2028] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <span>Transcript</span>
          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10.5px] font-normal text-[#9CA3AF]">
            {visibleSegments.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-lg border border-[#262834] bg-[#16171E] px-2.5 py-1">
            <Search className="h-3 w-3 text-[#7F8496]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchQueryChange(e.target.value);
                setMatchCursor(0);
              }}
              placeholder="Search in transcript..."
              className="w-36 bg-transparent text-[11px] text-white placeholder-[#6B7280] focus:outline-none sm:w-44"
            />
          </div>

          {matchingIds.length > 0 && (
            <div className="flex items-center gap-1 text-[10.5px] text-[#9CA3AF]">
              <span>
                {(matchCursor % matchingIds.length) + 1}/{matchingIds.length}
              </span>
              <button
                type="button"
                onClick={() => jumpToMatch(matchCursor - 1)}
                aria-label="Previous search match"
                className="rounded p-1 hover:bg-white/10 hover:text-white"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => jumpToMatch(matchCursor + 1)}
                aria-label="Next search match"
                className="rounded p-1 hover:bg-white/10 hover:text-white"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Segments List */}
      <div
        ref={containerRef}
        onWheel={() => {
          if (!programmaticScrollRef.current && autoScrollEnabled) {
            onPauseAutoScroll();
          }
        }}
        className="flex-1 space-y-2 overflow-y-auto p-4"
      >
        {visibleSegments.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#6B7280]">
            No transcript segments recorded for this meeting yet.
          </div>
        ) : (
          visibleSegments.map((seg) => {
            const isPrimary = primarySegmentId === seg.id;
            const isOverlapActive = !isPrimary && activeSegmentIds.includes(seg.id);
            const isEditing = editingId === seg.id;

            return (
              <div
                key={seg.id}
                ref={(el) => {
                  if (el) rowRefs.current.set(seg.id, el);
                  else rowRefs.current.delete(seg.id);
                }}
                className={`group rounded-xl border p-3.5 transition-colors ${
                  isPrimary
                    ? "border-l-4 border-violet-500 border-l-pink-500 bg-[#1B1730]"
                    : isOverlapActive
                      ? "border-violet-500/40 bg-[#171525]"
                      : "border-[#1C1E27] bg-[#13141A] hover:border-[#2B2E3C]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${speakerBadgeClass(
                        seg.speaker_label,
                      )}`}
                    >
                      {speakerInitials(seg.speaker_label)}
                    </span>
                    <span className="text-xs font-semibold text-white">{seg.speaker_label}</span>

                    {seg.has_source_timestamps ? (
                      <button
                        type="button"
                        onClick={() => onSeekTo(seg.start_ms)}
                        className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10.5px] text-violet-300 hover:bg-violet-500/20"
                      >
                        {formatMs(seg.start_ms)}
                      </button>
                    ) : (
                      <span className="text-[10px] text-[#6B7280]">#{seg.sequence_index + 1}</span>
                    )}

                    {isOverlapActive && (
                      <span className="rounded bg-pink-500/20 px-1.5 py-0.5 text-[9.5px] font-medium text-pink-300">
                        Overlapping
                      </span>
                    )}
                    {seg.is_edited && (
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9.5px] text-[#9CA3AF]">
                        Edited
                      </span>
                    )}
                  </div>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => beginEdit(seg)}
                      aria-label={`Edit segment ${seg.sequence_index + 1}`}
                      className="rounded p-1 text-[#7F8496] opacity-70 transition-opacity hover:bg-white/10 hover:text-white group-hover:opacity-100"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-2.5 space-y-2 text-xs">
                    <input
                      type="text"
                      value={draftSpeaker}
                      onChange={(e) => setDraftSpeaker(e.target.value)}
                      placeholder="Speaker name"
                      className="w-full rounded-lg border border-[#2C2F3D] bg-[#0F1016] px-2.5 py-1.5 text-xs text-white focus:border-violet-500 focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      className="w-full rounded-lg border border-violet-500 bg-[#0F1016] p-2.5 text-xs leading-relaxed text-white focus:outline-none"
                    />
                    {editError && (
                      <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-2 text-rose-200">
                        <p>{editError}</p>
                        {isConflict && (
                          <button
                            type="button"
                            onClick={() => {
                              onRefreshTranscript();
                              setEditingId(null);
                            }}
                            className="mt-1 underline hover:text-white"
                          >
                            Reload latest segment version
                          </button>
                        )}
                      </div>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2C2F3D] px-2.5 py-1 text-[#D1D5DB]"
                      >
                        <X className="h-3 w-3" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={patchTranscript.isPending}
                        onClick={() => void saveEdit(seg)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#7C4DFF] px-3 py-1 font-semibold text-white hover:bg-[#6B3BF5]"
                      >
                        <Check className="h-3 w-3" />
                        {patchTranscript.isPending ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p
                    onClick={() => {
                      if (hasSourceTimestamps) onSeekTo(seg.start_ms);
                    }}
                    className={`mt-2 pl-8 text-[13px] leading-relaxed text-[#D1D5DB] ${
                      hasSourceTimestamps ? "cursor-pointer" : ""
                    }`}
                  >
                    {splitHighlightTokens(seg.text, searchQuery).map((tok, idx) =>
                      tok.match ? (
                        <mark
                          key={idx}
                          className="rounded bg-pink-500/35 px-0.5 text-white"
                        >
                          {tok.text}
                        </mark>
                      ) : (
                        <span key={idx}>{tok.text}</span>
                      ),
                    )}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Resume Auto-Scroll Floating Pill */}
      {!autoScrollEnabled && hasSourceTimestamps && (
        <div className="absolute bottom-4 right-4 z-20">
          <button
            type="button"
            onClick={onResumeAutoScroll}
            className="rounded-full border border-violet-500/50 bg-[#1B1633] px-3.5 py-1.5 text-[11px] font-semibold text-violet-200 shadow-lg hover:bg-violet-600 hover:text-white"
          >
            Resume Auto-Scroll
          </button>
        </div>
      )}
    </div>
  );
}
