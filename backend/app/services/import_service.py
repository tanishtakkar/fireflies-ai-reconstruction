from __future__ import annotations

import hashlib
import json
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.exceptions import (
    ConflictError,
    PayloadTooLargeError,
    UnsupportedFormatError,
    ValidationDomainError,
)
from app.domain.enums import ImportFormat, MeetingPlatform, MeetingStatus
from app.domain.invariants import DomainRuleError, validate_meeting_title
from app.domain.summary_generator import generate_extractive_summary
from app.models.media_import import ImportRecord
from app.models.meeting import Meeting, MeetingParticipant, utc_now
from app.models.summary import Summary, SummarySection
from app.models.transcript import TranscriptSegment
from app.parsers.transcript_parsers import parse_transcript_bytes
from app.repositories.import_repo import ImportRepository
from app.repositories.meeting_repo import MeetingRepository, ParticipantRepository
from app.schemas.workspace import ImportTranscriptOut


def _resolve_format(source_format: str | None, filename: str | None) -> str:
    if source_format and source_format.lower().strip() in ("txt", "vtt", "json"):
        return source_format.lower().strip()
    if filename:
        ext = Path(filename).suffix.lower().lstrip(".")
        if ext in ("txt", "vtt", "json"):
            return ext
    raise UnsupportedFormatError(
        "Unsupported transcript format. Supported formats are: txt, vtt, json."
    )


class ImportService:
    def __init__(self, db: Session, settings: Settings) -> None:
        self.db = db
        self.settings = settings
        self.import_repo = ImportRepository(db)
        self.meeting_repo = MeetingRepository(db)
        self.participant_repo = ParticipantRepository(db)

    def import_transcript(
        self,
        *,
        raw_bytes: bytes,
        source_format: str | None,
        title: str | None,
        platform: str = MeetingPlatform.UPLOAD.value,
        original_filename: str | None = None,
        idempotency_key: str | None = None,
    ) -> ImportTranscriptOut:
        if len(raw_bytes) > self.settings.max_transcript_upload_bytes:
            raise PayloadTooLargeError(
                f"Transcript exceeds maximum allowed size of {self.settings.max_transcript_upload_bytes} bytes."
            )

        resolved_format = _resolve_format(source_format, original_filename)
        checksum = hashlib.sha256(raw_bytes).hexdigest()
        clean_key = idempotency_key.strip() if idempotency_key and idempotency_key.strip() else None

        # 1. Idempotency check BEFORE parsing/writing
        if clean_key:
            existing = self.import_repo.get_by_idempotency_key(clean_key)
            if existing is not None:
                if existing.sha256_checksum != checksum:
                    raise ConflictError(
                        "Idempotency-Key was already used with a different transcript payload.",
                        details=[
                            {
                                "field": "Idempotency-Key",
                                "issue": "Payload checksum does not match prior import for this key.",
                            }
                        ],
                    )
                if existing.meeting_id:
                    existing_meeting = self.meeting_repo.get_by_id(existing.meeting_id)
                    has_ts = (
                        bool(existing_meeting.segments)
                        and all(s.has_source_timestamps for s in existing_meeting.segments)
                        if existing_meeting
                        else False
                    )
                    return ImportTranscriptOut(
                        import_id=existing.id,
                        meeting_id=existing.meeting_id,
                        title=existing_meeting.title if existing_meeting else (title or "Imported Meeting"),
                        source_format=existing.source_format,
                        segment_count=existing.segment_count,
                        has_source_timestamps=has_ts,
                        sha256_checksum=existing.sha256_checksum,
                        idempotent_replay=True,
                        created_at=existing.created_at,
                    )

        # 2. Parse & normalize segments
        try:
            segments = parse_transcript_bytes(
                raw_bytes,
                resolved_format,
                self.settings.max_transcript_upload_bytes,
            )
            default_title = (
                Path(original_filename).stem.replace("_", " ").replace("-", " ").strip()
                if original_filename
                else "Imported Transcript"
            )
            meeting_title = validate_meeting_title(title or default_title or "Imported Transcript")
        except OverflowError as exc:
            raise PayloadTooLargeError(str(exc)) from exc
        except DomainRuleError as exc:
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc

        has_ts = all(seg.has_source_timestamps for seg in segments)
        duration_ms = max((seg.end_ms for seg in segments), default=0) if has_ts else 0

        # 3. Single atomic transaction for Meeting + Participants + Segments + Summary + ImportRecord
        try:
            meeting = Meeting(
                title=meeting_title,
                description=f"Imported from {resolved_format.upper()} transcript.",
                status=MeetingStatus.COMPLETED.value,
                platform=platform if platform in {p.value for p in MeetingPlatform} else MeetingPlatform.UPLOAD.value,
                started_at=utc_now(),
                duration_ms=duration_ms,
                language="en",
            )
            self.db.add(meeting)
            self.db.flush()

            speaker_to_participant_id: dict[str, str] = {}
            speaker_talk_ms: dict[str, int] = {}
            for seg in segments:
                if seg.speaker_label not in speaker_to_participant_id:
                    p = self.participant_repo.get_or_create(seg.speaker_label)
                    speaker_to_participant_id[seg.speaker_label] = p.id
                if seg.has_source_timestamps and seg.end_ms > seg.start_ms:
                    speaker_talk_ms[seg.speaker_label] = speaker_talk_ms.get(seg.speaker_label, 0) + (
                        seg.end_ms - seg.start_ms
                    )

            for speaker_label, pid in speaker_to_participant_id.items():
                self.db.add(
                    MeetingParticipant(
                        meeting_id=meeting.id,
                        participant_id=pid,
                        role="speaker",
                        talk_time_ms=speaker_talk_ms.get(speaker_label, 0),
                    )
                )

            for seg in segments:
                self.db.add(
                    TranscriptSegment(
                        meeting_id=meeting.id,
                        participant_id=speaker_to_participant_id.get(seg.speaker_label),
                        speaker_label=seg.speaker_label,
                        sequence_index=seg.sequence_index,
                        start_ms=seg.start_ms,
                        end_ms=seg.end_ms,
                        has_source_timestamps=seg.has_source_timestamps,
                        text=seg.text,
                        confidence=seg.confidence,
                    )
                )

            draft = generate_extractive_summary(
                meeting.title,
                [
                    (s.speaker_label, s.start_ms, s.end_ms, s.text, s.has_source_timestamps)
                    for s in segments
                ],
            )
            summary = Summary(
                meeting_id=meeting.id,
                overview=draft.overview,
                keywords_json=json.dumps(draft.keywords),
                model_label=draft.model_label,
            )
            self.db.add(summary)
            self.db.flush()

            for sec in draft.sections:
                self.db.add(
                    SummarySection(
                        summary_id=summary.id,
                        section_type=sec.section_type,
                        title=sec.title,
                        content=sec.content,
                        start_ms=sec.start_ms,
                        sort_order=sec.sort_order,
                    )
                )

            import_rec = ImportRecord(
                meeting_id=meeting.id,
                idempotency_key=clean_key,
                source_format=resolved_format if resolved_format in {f.value for f in ImportFormat} else "txt",
                original_filename=original_filename,
                sha256_checksum=checksum,
                status="completed",
                segment_count=len(segments),
            )
            self.db.add(import_rec)
            self.db.commit()
            self.db.refresh(import_rec)
        except Exception:
            self.db.rollback()
            raise

        return ImportTranscriptOut(
            import_id=import_rec.id,
            meeting_id=meeting.id,
            title=meeting.title,
            source_format=import_rec.source_format,
            segment_count=import_rec.segment_count,
            has_source_timestamps=has_ts,
            sha256_checksum=checksum,
            idempotent_replay=False,
            created_at=import_rec.created_at,
        )
