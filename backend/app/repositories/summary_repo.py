from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.summary import Summary, SummarySection


class SummaryRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_meeting_id(self, meeting_id: str) -> Summary | None:
        stmt = (
            select(Summary)
            .where(Summary.meeting_id == meeting_id)
            .options(selectinload(Summary.sections))
        )
        return self.db.scalar(stmt)

    def replace_sections(self, summary: Summary, sections: list[SummarySection]) -> None:
        self.db.query(SummarySection).filter(SummarySection.summary_id == summary.id).delete()
        self.db.flush()
        for sec in sections:
            sec.summary_id = summary.id
            self.db.add(sec)
        self.db.flush()
