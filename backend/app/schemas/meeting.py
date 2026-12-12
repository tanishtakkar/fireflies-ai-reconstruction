from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.domain.enums import MeetingPlatform, MeetingStatus


class ParticipantInput(BaseModel):
    display_name: str = Field(min_length=1, max_length=160)
    email: str | None = Field(default=None, max_length=255)
    role: str = Field(default="attendee", max_length=32)


class ParticipantOut(BaseModel):
    id: str
    display_name: str
    email: str | None = None
    avatar_color: str
    role: str = "attendee"
    talk_time_ms: int = 0


class TopicOut(BaseModel):
    id: str
    name: str
    slug: str
    color: str


class SpeakerStatOut(BaseModel):
    speaker_label: str
    talk_time_ms: int
    talk_time_percent: float
    word_count: int
    wpm: int
    segment_count: int


class TranscriptAnalyticsOut(BaseModel):
    analytics_available: bool
    unavailable_reason: str | None = None
    total_talk_time_ms: int
    speakers: list[SpeakerStatOut] = Field(default_factory=list)
    sentiment_label: str = "heuristic_local"
    sentiment_breakdown: dict[str, float] = Field(default_factory=dict)


class MeetingCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    status: MeetingStatus = MeetingStatus.COMPLETED
    platform: MeetingPlatform = MeetingPlatform.MANUAL
    started_at: datetime | None = None
    duration_ms: int = Field(default=0, ge=0)
    language: str = Field(default="en", max_length=16)
    participants: list[ParticipantInput] = Field(default_factory=list)
    topics: list[str] = Field(default_factory=list)


class MeetingUpdateRequest(BaseModel):
    expected_version: int = Field(ge=1)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    status: MeetingStatus | None = None
    platform: MeetingPlatform | None = None
    started_at: datetime | None = None
    duration_ms: int | None = Field(default=None, ge=0)
    language: str | None = Field(default=None, max_length=16)
    participants: list[ParticipantInput] | None = None
    topics: list[str] | None = None


class MeetingListItemOut(BaseModel):
    id: str
    title: str
    description: str | None = None
    status: str
    platform: str
    started_at: datetime
    duration_ms: int
    language: str
    version: int
    participant_count: int
    segment_count: int
    open_task_count: int
    topics: list[TopicOut] = Field(default_factory=list)
    participants: list[ParticipantOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class PaginatedMeetingsOut(BaseModel):
    items: list[MeetingListItemOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class MeetingDetailOut(BaseModel):
    id: str
    title: str
    description: str | None = None
    status: str
    platform: str
    started_at: datetime
    duration_ms: int
    language: str
    version: int
    participants: list[ParticipantOut] = Field(default_factory=list)
    topics: list[TopicOut] = Field(default_factory=list)
    segment_count: int
    has_source_timestamps: bool
    open_task_count: int
    completed_task_count: int
    analytics: TranscriptAnalyticsOut
    created_at: datetime
    updated_at: datetime
