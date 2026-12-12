from __future__ import annotations

import json
import re
from typing import Any

from app.domain.enums import ImportFormat
from app.domain.invariants import DomainRuleError, normalize_speaker_label
from app.domain.transcript_engine import NormalizedSegment, normalize_segments

VTT_TIMESTAMP_RE = re.compile(
    r"^(?:(\d{2,}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{2,}):)?(\d{2}):(\d{2})[.,](\d{3})"
)
VTT_VOICE_TAG_RE = re.compile(r"^<v\s+([^>]+)>(.+?)(?:</v>)?$", re.IGNORECASE)
TXT_TIMED_LINE_RE = re.compile(
    r"^\[?(?:(\d{1,2}):)?(\d{2}):(\d{2})(?:[.,](\d{1,3}))?\]?\s*([^:]{1,80}):\s*(.+)$"
)
TXT_SPEAKER_LINE_RE = re.compile(r"^([A-Za-z][A-Za-z0-9 ._\-]{0,60}):\s+(.+)$")


def _to_ms(hours: str | None, minutes: str, seconds: str, millis: str | None) -> int:
    h = int(hours) if hours else 0
    m = int(minutes)
    s = int(seconds)
    ms_str = (millis or "0").ljust(3, "0")[:3]
    ms = int(ms_str)
    if m >= 60 or s >= 60:
        raise DomainRuleError("Timestamp minutes and seconds must be < 60.", field="timestamp")
    return ((h * 3600) + (m * 60) + s) * 1000 + ms


def parse_vtt(content: str) -> list[NormalizedSegment]:
    text = content.lstrip("\ufeff").replace("\r\n", "\n").strip()
    if not text.startswith("WEBVTT"):
        raise DomainRuleError("Invalid WebVTT file: missing WEBVTT header.", field="content")

    blocks = re.split(r"\n{2,}", text)
    raw: list[NormalizedSegment] = []

    for block in blocks[1:]:
        lines = [ln.strip() for ln in block.split("\n") if ln.strip()]
        if not lines or lines[0].upper().startswith("NOTE"):
            continue

        ts_idx = 0
        match = VTT_TIMESTAMP_RE.match(lines[0])
        if not match and len(lines) > 1:
            ts_idx = 1
            match = VTT_TIMESTAMP_RE.match(lines[1])

        if not match:
            raise DomainRuleError(
                f"Malformed WebVTT cue timestamp near: '{lines[0][:60]}'",
                field="content",
            )

        start_ms = _to_ms(match.group(1), match.group(2), match.group(3), match.group(4))
        end_ms = _to_ms(match.group(5), match.group(6), match.group(7), match.group(8))
        cue_text = " ".join(lines[ts_idx + 1 :]).strip()
        if not cue_text:
            continue

        speaker = "Unknown Speaker"
        voice_match = VTT_VOICE_TAG_RE.match(cue_text)
        if voice_match:
            speaker = normalize_speaker_label(voice_match.group(1))
            cue_text = voice_match.group(2).strip()
        else:
            spk_match = TXT_SPEAKER_LINE_RE.match(cue_text)
            if spk_match:
                speaker = normalize_speaker_label(spk_match.group(1))
                cue_text = spk_match.group(2).strip()

        raw.append(
            NormalizedSegment(
                speaker_label=speaker,
                sequence_index=len(raw),
                start_ms=start_ms,
                end_ms=end_ms,
                text=cue_text,
                has_source_timestamps=True,
            )
        )

    return normalize_segments(raw)


def parse_txt(content: str) -> list[NormalizedSegment]:
    text = content.lstrip("\ufeff").replace("\r\n", "\n").strip()
    if not text:
        raise DomainRuleError("TXT transcript content is empty.", field="content")

    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]
    parsed_timed: list[tuple[str, int, str]] = []
    parsed_plain: list[tuple[str, str]] = []
    any_timed = False

    for ln in lines:
        timed = TXT_TIMED_LINE_RE.match(ln)
        if timed:
            any_timed = True
            start_ms = _to_ms(timed.group(1), timed.group(2), timed.group(3), timed.group(4))
            parsed_timed.append((normalize_speaker_label(timed.group(5)), start_ms, timed.group(6).strip()))
            continue

        spk = TXT_SPEAKER_LINE_RE.match(ln)
        if spk:
            parsed_plain.append((normalize_speaker_label(spk.group(1)), spk.group(2).strip()))
        else:
            parsed_plain.append(("Unknown Speaker", ln))

    raw: list[NormalizedSegment] = []
    if any_timed and len(parsed_timed) == len(lines):
        for idx, (speaker, start_ms, body) in enumerate(parsed_timed):
            if idx + 1 < len(parsed_timed) and parsed_timed[idx + 1][1] >= start_ms:
                end_ms = parsed_timed[idx + 1][1]
            else:
                end_ms = start_ms
            raw.append(
                NormalizedSegment(
                    speaker_label=speaker,
                    sequence_index=idx,
                    start_ms=start_ms,
                    end_ms=end_ms,
                    text=body,
                    has_source_timestamps=True,
                )
            )
    else:
        # Plain text without complete source timestamps: NEVER invent timing.
        combined = (
            [(s, b) for s, _, b in parsed_timed] + parsed_plain
            if parsed_timed
            else parsed_plain
        )
        for idx, (speaker, body) in enumerate(combined):
            raw.append(
                NormalizedSegment(
                    speaker_label=speaker,
                    sequence_index=idx,
                    start_ms=0,
                    end_ms=0,
                    text=body,
                    has_source_timestamps=False,
                )
            )

    return normalize_segments(raw)


def parse_json(content: str) -> list[NormalizedSegment]:
    try:
        payload: Any = json.loads(content.lstrip("\ufeff"))
    except json.JSONDecodeError as exc:
        raise DomainRuleError(f"Invalid JSON transcript: {exc.msg}", field="content") from exc

    items: Any = payload["segments"] if isinstance(payload, dict) and "segments" in payload else payload
    if not isinstance(items, list) or not items:
        raise DomainRuleError(
            "JSON transcript must be a non-empty array or an object with a 'segments' array.",
            field="segments",
        )

    raw: list[NormalizedSegment] = []
    for idx, item in enumerate(items):
        if not isinstance(item, dict):
            raise DomainRuleError(f"Segment at index {idx} must be a JSON object.", field=f"segments.{idx}")

        body = str(item.get("text", "")).strip()
        if not body:
            raise DomainRuleError(f"Segment at index {idx} is missing non-empty 'text'.", field=f"segments.{idx}.text")

        speaker = normalize_speaker_label(
            str(item.get("speaker_label") or item.get("speaker") or "Unknown Speaker")
        )
        has_ts = "start_ms" in item and item["start_ms"] is not None
        if has_ts:
            try:
                start_ms = int(item["start_ms"])
                end_ms = int(item.get("end_ms", start_ms))
            except (TypeError, ValueError) as exc:
                raise DomainRuleError(
                    f"Segment at index {idx} has non-integer timestamps.",
                    field=f"segments.{idx}",
                ) from exc
        else:
            start_ms, end_ms = 0, 0

        confidence = item.get("confidence")
        conf_val = float(confidence) if confidence is not None else None
        raw.append(
            NormalizedSegment(
                speaker_label=speaker,
                sequence_index=idx,
                start_ms=start_ms,
                end_ms=end_ms,
                text=body,
                has_source_timestamps=has_ts,
                confidence=conf_val,
            )
        )

    return normalize_segments(raw)


def parse_transcript_bytes(
    raw_bytes: bytes,
    source_format: str,
    max_bytes: int,
) -> list[NormalizedSegment]:
    if len(raw_bytes) > max_bytes:
        raise OverflowError(f"Transcript file exceeds maximum allowed size of {max_bytes} bytes.")
    try:
        decoded = raw_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise DomainRuleError("Transcript file must be valid UTF-8 text.", field="file") from exc

    fmt = source_format.lower().strip()
    if fmt == ImportFormat.VTT.value:
        return parse_vtt(decoded)
    if fmt == ImportFormat.TXT.value:
        return parse_txt(decoded)
    if fmt == ImportFormat.JSON.value:
        return parse_json(decoded)
    raise DomainRuleError(f"Unsupported transcript format '{source_format}'.", field="format")
