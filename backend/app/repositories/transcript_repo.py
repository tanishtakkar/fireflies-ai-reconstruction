from __future__ import annotations

from sqlalchemy import asc, func, select
from sqlalchemy.orm import Session

from app.models.transcript import TranscriptSegment


class TranscriptRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_for_meeting(
        self,
        meeting_id: str,
        *,
        q: str | None = None,
        speaker: str | None = None,
        offset: int = 0,
        limit: int = 500,
    ) -> list[TranscriptSegment]:
        stmt = select(TranscriptSegment).where(TranscriptSegment.meeting_id == meeting_id)
        if q and q.strip():
            pattern = f"%{q.strip().lower()}%"
            stmt = stmt.where(
                func.lower(TranscriptSegment.text).like(pattern)
                | func.lower(TranscriptSegment.speaker_label).like(pattern)
            )
        if speaker and speaker.strip():
            stmt = stmt.where(func.lower(TranscriptSegment.speaker_label) == speaker.strip().lower())

        stmt = stmt.order_by(asc(TranscriptSegment.sequence_index)).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def get_all_for_meeting(self, meeting_id: str) -> list[TranscriptSegment]:
        stmt = (
            select(TranscriptSegment)
            .where(TranscriptSegment.meeting_id == meeting_id)
            .order_by(asc(TranscriptSegment.sequence_index))
        )
        return list(self.db.scalars(stmt).all())

    def get_segments_by_ids(self, meeting_id: str, segment_ids: list[str]) -> dict[str, TranscriptSegment]:
        if not segment_ids:
            return {}
        stmt = select(TranscriptSegment).where(
            TranscriptSegment.meeting_id == meeting_id,
            TranscriptSegment.id.in_(segment_ids),
        )
        return {seg.id: seg for seg in self.db.scalars(stmt).all()}
