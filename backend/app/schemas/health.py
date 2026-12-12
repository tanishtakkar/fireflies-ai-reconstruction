from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ErrorDetail(BaseModel):
    field: str | None = None
    issue: str


class ErrorBody(BaseModel):
    code: str
    message: str
    details: list[ErrorDetail] = Field(default_factory=list)
    request_id: str


class ErrorEnvelope(BaseModel):
    error: ErrorBody


class HealthResponse(BaseModel):
    status: str = Field(examples=["ok"])
    service: str
    version: str
    environment: str
    timestamp_utc: datetime


class SqlitePragmas(BaseModel):
    journal_mode: str
    foreign_keys: int
    busy_timeout: int
    synchronous: int


class ReadinessResponse(BaseModel):
    status: str = Field(examples=["ready"])
    database_ok: bool
    sqlite_version: str
    fts5_available: bool
    pragmas: SqlitePragmas
    details: dict[str, Any] = Field(default_factory=dict)
