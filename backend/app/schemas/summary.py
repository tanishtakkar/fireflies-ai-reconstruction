from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.domain.enums import SectionType


class SummarySectionIn(BaseModel):
    section_type: SectionType
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    start_ms: int | None = Field(default=None, ge=0)
    sort_order: int = Field(ge=0)


class SummarySectionOut(BaseModel):
    id: str
    section_type: str
    title: str
    content: str
    start_ms: int | None = None
    sort_order: int


class SummaryOut(BaseModel):
    id: str
    meeting_id: str
    overview: str
    keywords: list[str] = Field(default_factory=list)
    model_label: str
    version: int
    sections: list[SummarySectionOut] = Field(default_factory=list)
    updated_at: datetime


class SummaryUpdateRequest(BaseModel):
    expected_version: int = Field(ge=1)
    overview: str | None = None
    keywords: list[str] | None = None
    sections: list[SummarySectionIn] | None = None
