from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.settings import WorkspaceSettings


class SettingsRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_or_create_default(self) -> WorkspaceSettings:
        settings = self.db.scalar(
            select(WorkspaceSettings).where(WorkspaceSettings.id == "default")
        )
        if settings is None:
            settings = WorkspaceSettings(id="default", plan_tier="free")
            self.db.add(settings)
            self.db.flush()
        return settings
