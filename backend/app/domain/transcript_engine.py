from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, Sequence

from app.domain.invariants import (
    DomainRuleError,
    normalize_speaker_label,
    validate_segment_timing,
)


@dataclass(frozen=True)
class NormalizedSegment:
    speaker_label: str
    sequence_index: int
    start_ms: int
    end_ms: int
    text: str
    has_source_timestamps: bool = True
    confidence: float | None = None


@dataclass(frozen=True)
class ActiveSegmentMatch:
    active_ids: list[str]
    primary_id: str | None


@dataclass(frozen=True)
class SpeakerStat:
    speaker_label: str
    talk_time_ms: int
    talk_time_percent: float
    word_count: int
    wpm: int
    segment_count: int


@dataclass(frozen=True)
class TranscriptAnalytics:
    analytics_available: bool
    unavailable_reason: str | None
    total_talk_time_ms: int
    speakers: list[SpeakerStat]
    sentiment_label: str
    sentiment_breakdown: dict[str, float]


def normalize_segments(raw_segments: Sequence[NormalizedSegment]) -> list[NormalizedSegment]:
    """Validate and assign deterministic 0-based sequence indices."""
    if not raw_segments:
        raise DomainRuleError("Transcript must contain at least one segment.", field="segments")

    normalized: list[NormalizedSegment] = []
    for idx, seg in enumerate(raw_segments):
        text_clean = seg.text.strip()
        if not text_clean:
            continue
        speaker = normalize_speaker_label(seg.speaker_label)
        if seg.has_source_timestamps:
            start_ms, end_ms = validate_segment_timing(seg.start_ms, seg.end_ms)
        else:
            start_ms, end_ms = 0, 0
        normalized.append(
            NormalizedSegment(
                speaker_label=speaker,
                sequence_index=len(normalized),
                start_ms=start_ms,
                end_ms=end_ms,
                text=text_clean,
                has_source_timestamps=seg.has_source_timestamps,
                confidence=seg.confidence,
            )
        )

    if not normalized:
        raise DomainRuleError("Transcript contains no non-empty text segments.", field="segments")
    return normalized


def find_active_segments(
    segments: Iterable[tuple[str, int, int, int, bool]],
    current_ms: int,
) -> ActiveSegmentMatch:
    """Resolve all segments active at current_ms, supporting overlapping intervals.

    Each tuple is (segment_id, sequence_index, start_ms, end_ms, has_source_timestamps).
    Primary tie-breaking rule:
      1. Latest start_ms (descending)
      2. Lowest sequence_index (ascending)
    """
    if current_ms < 0:
        return ActiveSegmentMatch(active_ids=[], primary_id=None)

    overlapping: list[tuple[str, int, int]] = []
    for seg_id, seq_idx, start_ms, end_ms, has_ts in segments:
        if not has_ts:
            continue
        # Active when start_ms <= current_ms < end_ms (or exact point when start == end)
        if (start_ms <= current_ms < end_ms) or (start_ms == end_ms == current_ms):
            overlapping.append((seg_id, seq_idx, start_ms))

    if not overlapping:
        return ActiveSegmentMatch(active_ids=[], primary_id=None)

    overlapping.sort(key=lambda item: (-item[2], item[1]))
    return ActiveSegmentMatch(
        active_ids=[item[0] for item in overlapping],
        primary_id=overlapping[0][0],
    )


POSITIVE_WORDS = {
    "great", "aligned", "approved", "resolved", "shipped", "improved", "win",
    "excited", "strong", "success", "faster", "clean", "growth", "ready", "love",
}
NEGATIVE_WORDS = {
    "blocker", "blocked", "delay", "delayed", "risk", "issue", "bug", "churn",
    "failed", "slow", "concern", "problem", "dropped", "incident", "overdue",
}


def compute_heuristic_sentiment(texts: Sequence[str]) -> dict[str, float]:
    """Local keyword-based heuristic sentiment (explicitly labeled as heuristic_local)."""
    if not texts:
        return {"positive": 0.0, "neutral": 100.0, "negative": 0.0}

    pos_hits = 0
    neg_hits = 0
    neu_hits = 0
    for text in texts:
        words = {w.strip(".,!?;:\"'()").lower() for w in text.split()}
        p = len(words & POSITIVE_WORDS)
        n = len(words & NEGATIVE_WORDS)
        if p > n:
            pos_hits += 1
        elif n > p:
            neg_hits += 1
        else:
            neu_hits += 1

    total = len(texts)
    pos_pct = round((pos_hits / total) * 100, 1)
    neg_pct = round((neg_hits / total) * 100, 1)
    neu_pct = round(max(0.0, 100.0 - pos_pct - neg_pct), 1)
    return {"positive": pos_pct, "neutral": neu_pct, "negative": neg_pct}


def compute_speaker_analytics(
    segments: Sequence[tuple[str, int, int, str, bool]],
) -> TranscriptAnalytics:
    """Compute speaker talk-time % and WPM strictly from valid timestamped segments.

    Each tuple is (speaker_label, start_ms, end_ms, text, has_source_timestamps).
    For plain-text imports without source timestamps, returns analytics_available=False.
    """
    texts = [seg[3] for seg in segments]
    sentiment = compute_heuristic_sentiment(texts)

    valid_segments = [
        seg for seg in segments if seg[4] and seg[2] > seg[1]
    ]
    if not valid_segments:
        return TranscriptAnalytics(
            analytics_available=False,
            unavailable_reason="Analytics unavailable (no source timestamps)",
            total_talk_time_ms=0,
            speakers=[],
            sentiment_label="heuristic_local",
            sentiment_breakdown=sentiment,
        )

    by_speaker: dict[str, dict[str, int]] = {}
    total_ms = 0
    for speaker, start_ms, end_ms, text, _ in valid_segments:
        dur = end_ms - start_ms
        words = len(text.split())
        total_ms += dur
        bucket = by_speaker.setdefault(
            speaker, {"talk_time_ms": 0, "word_count": 0, "segment_count": 0}
        )
        bucket["talk_time_ms"] += dur
        bucket["word_count"] += words
        bucket["segment_count"] += 1

    stats: list[SpeakerStat] = []
    for speaker, data in by_speaker.items():
        talk_ms = data["talk_time_ms"]
        pct = round((talk_ms / total_ms) * 100, 1) if total_ms > 0 else 0.0
        minutes = talk_ms / 60_000.0
        wpm = int(round(data["word_count"] / minutes)) if minutes > 0 else 0
        stats.append(
            SpeakerStat(
                speaker_label=speaker,
                talk_time_ms=talk_ms,
                talk_time_percent=pct,
                word_count=data["word_count"],
                wpm=wpm,
                segment_count=data["segment_count"],
            )
        )

    stats.sort(key=lambda s: (-s.talk_time_ms, s.speaker_label))
    return TranscriptAnalytics(
        analytics_available=True,
        unavailable_reason=None,
        total_talk_time_ms=total_ms,
        speakers=stats,
        sentiment_label="heuristic_local",
        sentiment_breakdown=sentiment,
    )
