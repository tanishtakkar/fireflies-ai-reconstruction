from __future__ import annotations

from datetime import date, datetime

from pydantic import BaseModel, Field

from app.domain.enums import TaskPriority, TaskStatus


class ActionItemCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    assignee_name: str | None = Field(default=None, max_length=160)
    status: TaskStatus = TaskStatus.OPEN
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: date | None = None
    source_timestamp_ms: int | None = Field(default=None, ge=0)


class ActionItemUpdateRequest(BaseModel):
    expected_version: int = Field(ge=1)
    title: str | None = Field(default=None, min_length=1, max_length=500)
    assignee_name: str | None = Field(default=None, max_length=160)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: date | None = None
    source_timestamp_ms: int | None = Field(default=None, ge=0)


class ActionItemOut(BaseModel):
    id: str
    meeting_id: str
    assignee_participant_id: str | None = None
    assignee_name: str | None = None
    title: str
    status: str
    priority: str
    due_date: date | None = None
    source_timestamp_ms: int | None = None
    version: int
    created_at: datetime
    updated_at: datetime
