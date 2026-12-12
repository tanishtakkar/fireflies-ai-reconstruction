from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.domain.invariants import (
    DomainRuleError,
    normalize_speaker_label,
    validate_segment_timing,
)
from app.models.meeting import utc_now
from app.repositories.meeting_repo import MeetingRepository
from app.repositories.transcript_repo import TranscriptRepository
from app.schemas.transcript import (
    TranscriptBatchPatchRequest,
    TranscriptResponseOut,
    TranscriptSegmentOut,
)


class TranscriptService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.meeting_repo = MeetingRepository(db)
        self.transcript_repo = TranscriptRepository(db)

    def get_transcript(
        self,
        meeting_id: str,
        *,
        q: str | None = None,
        speaker: str | None = None,
        offset: int = 0,
        limit: int = 500,
    ) -> TranscriptResponseOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        segments = self.transcript_repo.list_for_meeting(
            meeting_id, q=q, speaker=speaker, offset=offset, limit=limit
        )
        has_ts = bool(segments) and all(s.has_source_timestamps for s in segments)
        return TranscriptResponseOut(
            meeting_id=meeting_id,
            total_segments=len(segments),
            has_source_timestamps=has_ts,
            segments=[
                TranscriptSegmentOut(
                    id=s.id,
                    meeting_id=s.meeting_id,
                    participant_id=s.participant_id,
                    speaker_label=s.speaker_label,
                    sequence_index=s.sequence_index,
                    start_ms=s.start_ms,
                    end_ms=s.end_ms,
                    has_source_timestamps=s.has_source_timestamps,
                    text=s.text,
                    confidence=s.confidence,
                    is_edited=s.is_edited,
                    version=s.version,
                    updated_at=s.updated_at,
                )
                for s in segments
            ],
        )

    def batch_update_segments(
        self,
        meeting_id: str,
        payload: TranscriptBatchPatchRequest,
    ) -> TranscriptResponseOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        ids = [item.id for item in payload.segments]
        existing_map = self.transcript_repo.get_segments_by_ids(meeting_id, ids)

        try:
            for item in payload.segments:
                seg = existing_map.get(item.id)
                if seg is None:
                    raise NotFoundError(
                        f"Transcript segment '{item.id}' not found in meeting '{meeting_id}'."
                    )
                if seg.version != item.expected_version:
                    raise ConflictError(
                        f"Segment '{seg.id}' version conflict: expected {item.expected_version}, current is {seg.version}.",
                        details=[{"field": "expected_version", "issue": f"Current version is {seg.version}"}],
                    )

                if item.speaker_label is not None:
                    seg.speaker_label = normalize_speaker_label(item.speaker_label)
                if item.text is not None:
                    cleaned = item.text.strip()
                    if not cleaned:
                        raise DomainRuleError("Transcript segment text cannot be empty.", field="text")
                    seg.text = cleaned
                if item.start_ms is not None or item.end_ms is not None:
                    new_start = item.start_ms if item.start_ms is not None else seg.start_ms
                    new_end = item.end_ms if item.end_ms is not None else seg.end_ms
                    validate_segment_timing(new_start, new_end)
                    seg.start_ms = new_start
                    seg.end_ms = new_end
                    seg.has_source_timestamps = True

                seg.is_edited = True
                seg.version += 1
                seg.updated_at = utc_now()

            self.db.commit()
        except (ConflictError, NotFoundError):
            self.db.rollback()
            raise
        except DomainRuleError as exc:
            self.db.rollback()
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc
        except Exception:
            self.db.rollback()
            raise

        return self.get_transcript(meeting_id)
