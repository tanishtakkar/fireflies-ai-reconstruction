from __future__ import annotations

import pytest

from app.domain.invariants import (
    DomainRuleError,
    normalize_speaker_label,
    validate_duration_ms,
    validate_meeting_title,
    validate_segment_timing,
    validate_task_priority,
    validate_task_status,
)
from app.domain.summary_generator import generate_extractive_summary
from app.domain.transcript_engine import compute_speaker_analytics, find_active_segments
from app.parsers.transcript_parsers import (
    parse_json,
    parse_transcript_bytes,
    parse_txt,
    parse_vtt,
)


def test_domain_invariants() -> None:
    assert validate_meeting_title("  Sprint Planning  ") == "Sprint Planning"
    with pytest.raises(DomainRuleError):
        validate_meeting_title("   ")

    assert validate_duration_ms(0) == 0
    with pytest.raises(DomainRuleError):
        validate_duration_ms(-100)

    assert validate_segment_timing(1000, 2500) == (1000, 2500)
    with pytest.raises(DomainRuleError):
        validate_segment_timing(-1, 500)
    with pytest.raises(DomainRuleError):
        validate_segment_timing(5000, 4000)

    assert normalize_speaker_label("  Sarah:  ") == "Sarah"
    assert normalize_speaker_label("   ") == "Unknown Speaker"

    assert validate_task_status("completed") == "completed"
    with pytest.raises(DomainRuleError):
        validate_task_status("invalid")

    assert validate_task_priority("high") == "high"
    with pytest.raises(DomainRuleError):
        validate_task_priority("urgent")


def test_overlapping_intervals_and_deterministic_tie_breaking() -> None:
    # seg-a: 0..10000 (seq 0), seg-b: 5000..12000 (seq 1), seg-c: 5000..15000 (seq 2)
    segments = [
        ("seg-a", 0, 0, 10000, True),
        ("seg-b", 1, 5000, 12000, True),
        ("seg-c", 2, 5000, 15000, True),
    ]
    match = find_active_segments(segments, 7500)
    assert set(match.active_ids) == {"seg-a", "seg-b", "seg-c"}
    # Latest start_ms = 5000 (seg-b and seg-c), lowest sequence_index = 1 (seg-b)
    assert match.primary_id == "seg-b"
    assert match.active_ids == ["seg-b", "seg-c", "seg-a"]


def test_speaker_analytics_valid_vs_plain_text_unavailable() -> None:
    timed = [
        ("Elena", 0, 30000, "one two three four five six seven eight nine ten", True),
        ("Marcus", 30000, 60000, "one two three four five", True),
    ]
    stats = compute_speaker_analytics(timed)
    assert stats.analytics_available is True
    assert stats.total_talk_time_ms == 60000
    assert stats.sentiment_label == "heuristic_local"
    assert len(stats.speakers) == 2
    assert stats.speakers[0].talk_time_percent == 50.0
    assert stats.speakers[0].wpm == 20  # 10 words in 0.5 min

    plain = [
        ("Elena", 0, 0, "Plain text without timestamps", False),
        ("Marcus", 0, 0, "Another plain line", False),
    ]
    plain_stats = compute_speaker_analytics(plain)
    assert plain_stats.analytics_available is False
    assert plain_stats.unavailable_reason == "Analytics unavailable (no source timestamps)"
    assert plain_stats.speakers == []


def test_parsers_vtt_txt_json_and_limits() -> None:
    vtt = """WEBVTT

00:00:01.000 --> 00:00:05.500
<v Elena>Let's review the roadmap.</v>

00:00:05.500 --> 00:00:11.000
Marcus: We agreed on FTS5 search.
"""
    vtt_segs = parse_vtt(vtt)
    assert len(vtt_segs) == 2
    assert vtt_segs[0].speaker_label == "Elena"
    assert vtt_segs[0].start_ms == 1000
    assert vtt_segs[0].end_ms == 5500
    assert vtt_segs[0].has_source_timestamps is True
    assert vtt_segs[1].speaker_label == "Marcus"

    with pytest.raises(DomainRuleError):
        parse_vtt("NOT A VTT FILE")

    plain_txt = "Alice: Hello team.\nBob: Let's ship Friday."
    txt_segs = parse_txt(plain_txt)
    assert len(txt_segs) == 2
    assert txt_segs[0].has_source_timestamps is False
    assert txt_segs[0].start_ms == 0 and txt_segs[0].end_ms == 0

    js = '{"segments": [{"speaker": "Priya", "start_ms": 0, "end_ms": 4000, "text": "Confirmed schema."}]}'
    json_segs = parse_json(js)
    assert len(json_segs) == 1
    assert json_segs[0].speaker_label == "Priya"
    assert json_segs[0].end_ms == 4000

    with pytest.raises(OverflowError):
        parse_transcript_bytes(b"a" * 100, "txt", max_bytes=50)


def test_extractive_summary_generator_is_honestly_labeled() -> None:
    segs = [
        ("Elena", 0, 5000, "We agreed on shipping the Q1 search beta.", True),
        ("Marcus", 5000, 10000, "Confirmed SQLite FTS5 indexing is ready.", True),
    ]
    draft = generate_extractive_summary("Strategy Sync", segs)
    assert draft.model_label == "local-extractive-demo"
    assert "Local Extractive Summary" in draft.overview
    assert len(draft.sections) >= 2
