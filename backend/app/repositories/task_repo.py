from __future__ import annotations

from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session

from app.models.task import ActionItem


class TaskRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, task_id: str) -> ActionItem | None:
        return self.db.scalar(select(ActionItem).where(ActionItem.id == task_id))

    def list_tasks(
        self,
        *,
        meeting_id: str | None = None,
        status: str | None = None,
        priority: str | None = None,
        q: str | None = None,
    ) -> list[ActionItem]:
        stmt = select(ActionItem)
        if meeting_id:
            stmt = stmt.where(ActionItem.meeting_id == meeting_id)
        if status:
            stmt = stmt.where(ActionItem.status == status)
        if priority:
            stmt = stmt.where(ActionItem.priority == priority)
        if q and q.strip():
            pattern = f"%{q.strip().lower()}%"
            stmt = stmt.where(
                func.lower(ActionItem.title).like(pattern)
                | func.lower(func.coalesce(ActionItem.assignee_name, "")).like(pattern)
            )
        stmt = stmt.order_by(asc(ActionItem.status), desc(ActionItem.created_at))
        return list(self.db.scalars(stmt).all())
