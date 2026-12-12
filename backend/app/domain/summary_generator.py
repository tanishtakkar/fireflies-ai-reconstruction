from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass
from typing import Sequence

from app.domain.enums import SectionType

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "from", "have", "will", "would",
    "should", "could", "about", "there", "their", "they", "them", "been", "were",
    "what", "when", "where", "which", "your", "ours", "into", "just", "also",
    "some", "more", "than", "then", "very", "here", "make", "need", "going",
    "let", "lets", "yeah", "okay", "sure", "thanks", "thank", "good", "great",
    "we", "you", "are", "was", "can", "all", "our", "out", "not", "but", "has",
}

DECISION_CUES = ("decided", "agreed", "approved", "confirmed", "let's go with", "finalized")
ACTION_CUES = ("action item", "follow up", "i'll ", "i will ", "we'll ", "please ", "by friday", "by monday", "by thursday", "assigned to", "schedule ", "send ", "prepare ", "update ")


@dataclass(frozen=True)
class DraftSection:
    section_type: str
    title: str
    content: str
    start_ms: int | None
    sort_order: int


@dataclass(frozen=True)
class DraftSummaryBundle:
    overview: str
    keywords: list[str]
    model_label: str
    sections: list[DraftSection]


def generate_extractive_summary(
    meeting_title: str,
    segments: Sequence[tuple[str, int, int, str, bool]],
) -> DraftSummaryBundle:
    """Deterministic local extractive summary grounded strictly in transcript segments.

    Each tuple is (speaker_label, start_ms, end_ms, text, has_source_timestamps).
    Explicitly labeled 'local-extractive-demo' (never claims an external LLM).
    """
    if not segments:
        return DraftSummaryBundle(
            overview=(
                f"[Local Extractive Summary — Demo] No transcript segments recorded yet for "
                f"'{meeting_title}'."
            ),
            keywords=[],
            model_label="local-extractive-demo",
            sections=[],
        )

    speakers = list(dict.fromkeys(seg[0] for seg in segments))
    all_text = " ".join(seg[3] for seg in segments)
    tokens = [
        tok
        for tok in re.findall(r"[a-zA-Z][a-zA-Z0-9_-]{3,}", all_text.lower())
        if tok not in STOPWORDS
    ]
    top_keywords = [word for word, _ in Counter(tokens).most_common(6)]

    # Overview grounded in opening + closing context
    opening_snippet = segments[0][3][:160].rstrip(".")
    closing_snippet = segments[-1][3][:160].rstrip(".") if len(segments) > 1 else ""
    overview = (
        f"[Local Extractive Summary — Demo] '{meeting_title}' included {len(speakers)} "
        f"speaker(s) ({', '.join(speakers[:4])}) across {len(segments)} transcript segments. "
        f"Discussion opened with: \"{opening_snippet}.\""
    )
    if closing_snippet:
        overview += f" Key wrap-up: \"{closing_snippet}.\""

    sections: list[DraftSection] = []
    sort_idx = 0

    # Key points: pick up to 3 substantive segments evenly spaced
    step = max(1, len(segments) // 3)
    key_bullets: list[str] = []
    for i in range(0, len(segments), step):
        if len(key_bullets) >= 3:
            break
        spk, _, _, txt, _ = segments[i]
        key_bullets.append(f"- {spk}: {txt[:180]}")
    if key_bullets:
        sections.append(
            DraftSection(
                section_type=SectionType.KEY_POINTS.value,
                title="Key Points",
                content="\n".join(key_bullets),
                start_ms=segments[0][1] if segments[0][4] else None,
                sort_order=sort_idx,
            )
        )
        sort_idx += 1

    # Decisions grounded in decision cues
    decision_lines: list[str] = []
    first_dec_ms: int | None = None
    for spk, start_ms, _, txt, has_ts in segments:
        low = txt.lower()
        if any(cue in low for cue in DECISION_CUES):
            decision_lines.append(f"- {spk}: {txt[:180]}")
            if first_dec_ms is None and has_ts:
                first_dec_ms = start_ms
            if len(decision_lines) >= 3:
                break
    if decision_lines:
        sections.append(
            DraftSection(
                section_type=SectionType.DECISION.value,
                title="Decisions",
                content="\n".join(decision_lines),
                start_ms=first_dec_ms,
                sort_order=sort_idx,
            )
        )
        sort_idx += 1

    # Chapters: partition transcript into up to 3 chronological chapters
    chapter_count = min(3, max(1, len(segments) // 4))
    chunk_size = max(1, len(segments) // chapter_count)
    for c in range(chapter_count):
        start_i = c * chunk_size
        if start_i >= len(segments):
            break
        spk, start_ms, _, txt, has_ts = segments[start_i]
        sections.append(
            DraftSection(
                section_type=SectionType.CHAPTER.value,
                title=f"Chapter {c + 1}: {spk}'s Discussion",
                content=txt[:220],
                start_ms=start_ms if has_ts else None,
                sort_order=sort_idx,
            )
        )
        sort_idx += 1

    return DraftSummaryBundle(
        overview=overview,
        keywords=top_keywords,
        model_label="local-extractive-demo",
        sections=sections,
    )
