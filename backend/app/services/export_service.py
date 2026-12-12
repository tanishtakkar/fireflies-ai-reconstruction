from __future__ import annotations

import json
import re
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError, ValidationDomainError
from app.domain.enums import ExportFormat
from app.domain.invariants import DomainRuleError
from app.parsers.exporters import (
    serialize_json,
    serialize_markdown,
    serialize_txt,
    serialize_vtt,
)
from app.repositories.meeting_repo import MeetingRepository
from app.repositories.summary_repo import SummaryRepository
from app.repositories.task_repo import TaskRepository
from app.repositories.transcript_repo import TranscriptRepository


@dataclass(frozen=True)
class ExportArtifact:
    filename: str
    media_type: str
    content: str


def _safe_slug(title: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", title.strip().lower()).strip("-")
    return slug[:60] or "meeting"


class ExportService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.meeting_repo = MeetingRepository(db)
        self.transcript_repo = TranscriptRepository(db)
        self.summary_repo = SummaryRepository(db)
        self.task_repo = TaskRepository(db)

    def export_meeting(self, meeting_id: str, export_format: str) -> ExportArtifact:
        meeting = self.meeting_repo.get_by_id(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        fmt = export_format.lower().strip()
        if fmt not in {f.value for f in ExportFormat}:
            raise ValidationDomainError(
                f"Unsupported export format '{export_format}'. Supported: md, txt, vtt, json.",
                details=[{"field": "format", "issue": "Must be one of: md, txt, vtt, json"}],
            )

        segments = self.transcript_repo.get_all_for_meeting(meeting_id)
        summary = self.summary_repo.get_by_meeting_id(meeting_id)
        tasks = self.task_repo.list_tasks(meeting_id=meeting_id)

        seg_dicts = [
            {
                "id": s.id,
                "sequence_index": s.sequence_index,
                "speaker_label": s.speaker_label,
                "start_ms": s.start_ms,
                "end_ms": s.end_ms,
                "has_source_timestamps": s.has_source_timestamps,
                "text": s.text,
            }
            for s in segments
        ]
        sec_dicts = (
            [
                {
                    "section_type": sec.section_type,
                    "title": sec.title,
                    "content": sec.content,
                    "start_ms": sec.start_ms,
                    "sort_order": sec.sort_order,
                }
                for sec in sorted(summary.sections, key=lambda x: x.sort_order)
            ]
            if summary
            else []
        )
        task_dicts = [
            {
                "id": t.id,
                "title": t.title,
                "assignee_name": t.assignee_name,
                "status": t.status,
                "priority": t.priority,
                "due_date": t.due_date.isoformat() if t.due_date else None,
                "source_timestamp_ms": t.source_timestamp_ms,
            }
            for t in tasks
        ]

        base = _safe_slug(meeting.title)

        try:
            if fmt == ExportFormat.MD.value:
                body = serialize_markdown(
                    title=meeting.title,
                    started_at_iso=meeting.started_at.isoformat(),
                    platform=meeting.platform,
                    overview=summary.overview if summary else None,
                    sections=sec_dicts,
                    segments=seg_dicts,
                    tasks=task_dicts,
                )
                return ExportArtifact(
                    filename=f"{base}.md",
                    media_type="text/markdown; charset=utf-8",
                    content=body,
                )

            if fmt == ExportFormat.TXT.value:
                return ExportArtifact(
                    filename=f"{base}.txt",
                    media_type="text/plain; charset=utf-8",
                    content=serialize_txt(seg_dicts),
                )

            if fmt == ExportFormat.VTT.value:
                return ExportArtifact(
                    filename=f"{base}.vtt",
                    media_type="text/vtt; charset=utf-8",
                    content=serialize_vtt(seg_dicts),
                )

            keywords = json.loads(summary.keywords_json) if summary else []
            payload = {
                "meeting": {
                    "id": meeting.id,
                    "title": meeting.title,
                    "description": meeting.description,
                    "status": meeting.status,
                    "platform": meeting.platform,
                    "started_at": meeting.started_at.isoformat(),
                    "duration_ms": meeting.duration_ms,
                    "language": meeting.language,
                },
                "summary": {
                    "overview": summary.overview if summary else "",
                    "keywords": keywords,
                    "model_label": summary.model_label if summary else "local-extractive-demo",
                    "sections": sec_dicts,
                },
                "action_items": task_dicts,
                "segments": seg_dicts,
            }
            return ExportArtifact(
                filename=f"{base}.json",
                media_type="application/json; charset=utf-8",
                content=serialize_json(payload),
            )
        except DomainRuleError as exc:
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc
