from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class SearchHitOut(BaseModel):
    category: str
    entity_id: str
    meeting_id: str
    meeting_title: str
    snippet: str
    speaker_label: str | None = None
    timestamp_ms: int | None = None


class SearchResponseOut(BaseModel):
    query: str
    scope: str
    engine: str
    total: int
    hits: list[SearchHitOut] = Field(default_factory=list)


class ImportTranscriptOut(BaseModel):
    import_id: str
    meeting_id: str
    title: str
    source_format: str
    segment_count: int
    has_source_timestamps: bool
    sha256_checksum: str
    idempotent_replay: bool = False
    created_at: datetime


class WorkspaceSettingsOut(BaseModel):
    id: str
    user_name: str
    user_email: str
    role: str | None = None
    job_title: str | None = None
    plan_tier: str
    onboarding_completed: bool
    onboarding_step: int
    selected_features: list[str] = Field(default_factory=list)
    meeting_prefs: dict[str, str | bool | int | float | None] = Field(default_factory=dict)
    connected_integrations: list[str] = Field(default_factory=list)
    promo_banner_dismissed: bool
    assistant_banner_dismissed: bool
    checklist_completed_ids: list[str] = Field(default_factory=list)
    version: int
    updated_at: datetime


class WorkspaceSettingsUpdateRequest(BaseModel):
    expected_version: int = Field(ge=1)
    user_name: str | None = Field(default=None, min_length=1, max_length=160)
    user_email: str | None = Field(default=None, max_length=255)
    role: str | None = Field(default=None, max_length=80)
    job_title: str | None = Field(default=None, max_length=120)
    onboarding_completed: bool | None = None
    onboarding_step: int | None = Field(default=None, ge=1, le=5)
    selected_features: list[str] | None = None
    meeting_prefs: dict[str, str | bool | int | float | None] | None = None
    connected_integrations: list[str] | None = None
    promo_banner_dismissed: bool | None = None
    assistant_banner_dismissed: bool | None = None
    checklist_completed_ids: list[str] | None = None
