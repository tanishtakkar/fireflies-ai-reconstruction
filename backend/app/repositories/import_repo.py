from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.media_import import ImportRecord


class ImportRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_idempotency_key(self, key: str) -> ImportRecord | None:
        return self.db.scalar(select(ImportRecord).where(ImportRecord.idempotency_key == key))
