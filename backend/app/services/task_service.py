from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.domain.invariants import (
    DomainRuleError,
    validate_task_priority,
    validate_task_status,
    validate_task_title,
)
from app.models.meeting import utc_now
from app.models.task import ActionItem
from app.repositories.meeting_repo import MeetingRepository
from app.repositories.task_repo import TaskRepository
from app.schemas.task import ActionItemCreateRequest, ActionItemOut, ActionItemUpdateRequest


def _to_task_out(task: ActionItem) -> ActionItemOut:
    return ActionItemOut(
        id=task.id,
        meeting_id=task.meeting_id,
        assignee_participant_id=task.assignee_participant_id,
        assignee_name=task.assignee_name,
        title=task.title,
        status=task.status,
        priority=task.priority,
        due_date=task.due_date,
        source_timestamp_ms=task.source_timestamp_ms,
        version=task.version,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


class TaskService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.meeting_repo = MeetingRepository(db)
        self.task_repo = TaskRepository(db)

    def list_tasks(
        self,
        *,
        meeting_id: str | None = None,
        status: str | None = None,
        priority: str | None = None,
        q: str | None = None,
    ) -> list[ActionItemOut]:
        if meeting_id is not None and self.meeting_repo.get_for_update(meeting_id) is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")
        tasks = self.task_repo.list_tasks(
            meeting_id=meeting_id, status=status, priority=priority, q=q
        )
        return [_to_task_out(t) for t in tasks]

    def create_task(self, meeting_id: str, payload: ActionItemCreateRequest) -> ActionItemOut:
        if self.meeting_repo.get_for_update(meeting_id) is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        try:
            title = validate_task_title(payload.title)
            status = validate_task_status(payload.status.value)
            priority = validate_task_priority(payload.priority.value)
        except DomainRuleError as exc:
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc

        try:
            task = ActionItem(
                meeting_id=meeting_id,
                assignee_name=payload.assignee_name.strip() if payload.assignee_name else None,
                title=title,
                status=status,
                priority=priority,
                due_date=payload.due_date,
                source_timestamp_ms=payload.source_timestamp_ms,
            )
            self.db.add(task)
            self.db.commit()
            self.db.refresh(task)
        except Exception:
            self.db.rollback()
            raise

        return _to_task_out(task)

    def update_task(self, task_id: str, payload: ActionItemUpdateRequest) -> ActionItemOut:
        task = self.task_repo.get_by_id(task_id)
        if task is None:
            raise NotFoundError(f"Action item '{task_id}' not found.")

        if task.version != payload.expected_version:
            raise ConflictError(
                f"Action item version conflict: expected {payload.expected_version}, current is {task.version}.",
                details=[{"field": "expected_version", "issue": f"Current version is {task.version}"}],
            )

        try:
            if payload.title is not None:
                task.title = validate_task_title(payload.title)
            if payload.assignee_name is not None:
                task.assignee_name = payload.assignee_name.strip() or None
            if payload.status is not None:
                task.status = validate_task_status(payload.status.value)
            if payload.priority is not None:
                task.priority = validate_task_priority(payload.priority.value)
            if payload.due_date is not None:
                task.due_date = payload.due_date
            if payload.source_timestamp_ms is not None:
                task.source_timestamp_ms = payload.source_timestamp_ms

            task.version += 1
            task.updated_at = utc_now()
            self.db.commit()
            self.db.refresh(task)
        except DomainRuleError as exc:
            self.db.rollback()
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc
        except Exception:
            self.db.rollback()
            raise

        return _to_task_out(task)

    def delete_task(self, task_id: str) -> None:
        task = self.task_repo.get_by_id(task_id)
        if task is None:
            raise NotFoundError(f"Action item '{task_id}' not found.")
        try:
            self.db.delete(task)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise
