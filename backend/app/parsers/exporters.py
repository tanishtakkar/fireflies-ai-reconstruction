from __future__ import annotations

import json
from typing import Any, Sequence

from app.domain.invariants import DomainRuleError


def format_ms_vtt(ms: int) -> str:
    total_seconds, millis = divmod(max(0, ms), 1000)
    hours, rem = divmod(total_seconds, 3600)
    minutes, seconds = divmod(rem, 60)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}.{millis:03d}"


def format_ms_short(ms: int) -> str:
    total_seconds = max(0, ms) // 1000
    minutes, seconds = divmod(total_seconds, 60)
    return f"{minutes:02d}:{seconds:02d}"


def serialize_markdown(
    *,
    title: str,
    started_at_iso: str,
    platform: str,
    overview: str | None,
    sections: Sequence[dict[str, Any]],
    segments: Sequence[dict[str, Any]],
    tasks: Sequence[dict[str, Any]],
) -> str:
    lines: list[str] = [
        f"# {title}",
        "",
        f"- **Date (UTC):** {started_at_iso}",
        f"- **Platform:** {platform}",
        "",
    ]

    if overview:
        lines.extend(["## Summary", "", overview, ""])

    for sec in sections:
        ts_suffix = f" ({format_ms_short(sec['start_ms'])})" if sec.get("start_ms") is not None else ""
        lines.extend([f"### {sec['title']}{ts_suffix}", "", sec["content"], ""])

    if tasks:
        lines.extend(["## Action Items", ""])
        for task in tasks:
            check = "x" if task["status"] == "completed" else " "
            owner = f" — *{task['assignee_name']}*" if task.get("assignee_name") else ""
            lines.append(f"- [{check}] {task['title']}{owner} (`{task['priority']}`)")
        lines.append("")

    lines.extend(["## Transcript", ""])
    for seg in segments:
        if seg["has_source_timestamps"]:
            lines.append(
                f"**[{format_ms_short(seg['start_ms'])}] {seg['speaker_label']}:** {seg['text']}"
            )
        else:
            lines.append(f"**{seg['speaker_label']}:** {seg['text']}")
        lines.append("")

    return "\n".join(lines).rstrip() + "\n"


def serialize_txt(segments: Sequence[dict[str, Any]]) -> str:
    lines: list[str] = []
    for seg in segments:
        if seg["has_source_timestamps"]:
            lines.append(f"[{format_ms_short(seg['start_ms'])}] {seg['speaker_label']}: {seg['text']}")
        else:
            lines.append(f"{seg['speaker_label']}: {seg['text']}")
    return "\n".join(lines) + "\n"


def serialize_vtt(segments: Sequence[dict[str, Any]]) -> str:
    if not segments:
        raise DomainRuleError("Cannot export empty transcript to WebVTT.", field="format")
    if not all(seg["has_source_timestamps"] for seg in segments):
        raise DomainRuleError(
            "WebVTT export requires source timestamps; plain-text imports without timing cannot be exported as VTT.",
            field="format",
        )

    lines: list[str] = ["WEBVTT", ""]
    for idx, seg in enumerate(segments, start=1):
        lines.append(str(idx))
        lines.append(f"{format_ms_vtt(seg['start_ms'])} --> {format_ms_vtt(seg['end_ms'])}")
        lines.append(f"<v {seg['speaker_label']}>{seg['text']}</v>")
        lines.append("")
    return "\n".join(lines)


def serialize_json(payload: dict[str, Any]) -> str:
    return json.dumps(payload, indent=2, default=str) + "\n"
