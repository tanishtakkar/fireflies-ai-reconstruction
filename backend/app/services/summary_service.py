from __future__ import annotations

import json

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.domain.summary_generator import generate_extractive_summary
from app.models.meeting import utc_now
from app.models.summary import Summary, SummarySection
from app.repositories.meeting_repo import MeetingRepository
from app.repositories.summary_repo import SummaryRepository
from app.repositories.transcript_repo import TranscriptRepository
from app.schemas.summary import SummaryOut, SummarySectionOut, SummaryUpdateRequest


def _to_summary_out(summary: Summary) -> SummaryOut:
    try:
        keywords = json.loads(summary.keywords_json)
        if not isinstance(keywords, list):
            keywords = []
    except json.JSONDecodeError:
        keywords = []

    return SummaryOut(
        id=summary.id,
        meeting_id=summary.meeting_id,
        overview=summary.overview,
        keywords=[str(k) for k in keywords],
        model_label=summary.model_label,
        version=summary.version,
        sections=[
            SummarySectionOut(
                id=sec.id,
                section_type=sec.section_type,
                title=sec.title,
                content=sec.content,
                start_ms=sec.start_ms,
                sort_order=sec.sort_order,
            )
            for sec in sorted(summary.sections, key=lambda x: x.sort_order)
        ],
        updated_at=summary.updated_at,
    )


class SummaryService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.meeting_repo = MeetingRepository(db)
        self.summary_repo = SummaryRepository(db)
        self.transcript_repo = TranscriptRepository(db)

    def get_summary(self, meeting_id: str) -> SummaryOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        summary = self.summary_repo.get_by_meeting_id(meeting_id)
        if summary is None:
            summary = Summary(
                meeting_id=meeting_id,
                overview="",
                keywords_json="[]",
                model_label="local-extractive-demo",
            )
            self.db.add(summary)
            self.db.commit()
            summary = self.summary_repo.get_by_meeting_id(meeting_id)
            assert summary is not None
        return _to_summary_out(summary)

    def update_summary(self, meeting_id: str, payload: SummaryUpdateRequest) -> SummaryOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        summary = self.summary_repo.get_by_meeting_id(meeting_id)
        if summary is None:
            raise NotFoundError(f"Summary for meeting '{meeting_id}' not found.")

        if summary.version != payload.expected_version:
            raise ConflictError(
                f"Summary version conflict: expected {payload.expected_version}, current is {summary.version}.",
                details=[{"field": "expected_version", "issue": f"Current version is {summary.version}"}],
            )

        try:
            if payload.overview is not None:
                summary.overview = payload.overview.strip()
            if payload.keywords is not None:
                clean_kw = [k.strip() for k in payload.keywords if k.strip()]
                summary.keywords_json = json.dumps(clean_kw)
            if payload.sections is not None:
                new_sections = [
                    SummarySection(
                        section_type=sec.section_type.value,
                        title=sec.title.strip(),
                        content=sec.content.strip(),
                        start_ms=sec.start_ms,
                        sort_order=idx,
                    )
                    for idx, sec in enumerate(
                        sorted(payload.sections, key=lambda x: x.sort_order)
                    )
                ]
                self.summary_repo.replace_sections(summary, new_sections)

            summary.version += 1
            summary.updated_at = utc_now()
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        refreshed = self.summary_repo.get_by_meeting_id(meeting_id)
        assert refreshed is not None
        return _to_summary_out(refreshed)

    def generate_draft_summary(self, meeting_id: str) -> SummaryOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        segments = self.transcript_repo.get_all_for_meeting(meeting_id)
        seg_tuples = [
            (s.speaker_label, s.start_ms, s.end_ms, s.text, s.has_source_timestamps)
            for s in segments
        ]
        draft = generate_extractive_summary(meeting.title, seg_tuples)

        try:
            summary = self.summary_repo.get_by_meeting_id(meeting_id)
            if summary is None:
                summary = Summary(
                    meeting_id=meeting_id,
                    overview=draft.overview,
                    keywords_json=json.dumps(draft.keywords),
                    model_label=draft.model_label,
                )
                self.db.add(summary)
                self.db.flush()
            else:
                summary.overview = draft.overview
                summary.keywords_json = json.dumps(draft.keywords)
                summary.model_label = draft.model_label
                summary.version += 1
                summary.updated_at = utc_now()

            new_sections = [
                SummarySection(
                    section_type=sec.section_type,
                    title=sec.title,
                    content=sec.content,
                    start_ms=sec.start_ms,
                    sort_order=sec.sort_order,
                )
                for sec in draft.sections
            ]
            self.summary_repo.replace_sections(summary, new_sections)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        refreshed = self.summary_repo.get_by_meeting_id(meeting_id)
        assert refreshed is not None
        return _to_summary_out(refreshed)
