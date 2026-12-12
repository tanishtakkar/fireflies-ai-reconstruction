"""Strictly typed Pydantic v2 schemas for Phase 7 dashboard extension endpoints."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# --- AI Skills ---
class AISkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    category: str
    description: str
    prompt_template: str
    author: str
    usage_count: int
    is_enabled: bool
    is_custom: bool
    icon_color: str
    created_at: datetime
    updated_at: datetime


class AISkillCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    category: str = Field(default="Engineering", min_length=2, max_length=80)
    description: str = Field(default="", max_length=1000)
    prompt_template: str = Field(default="", max_length=4000)
    icon_color: str = Field(default="#7C4DFF", max_length=32)
    is_enabled: bool = True


class AISkillUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    category: str | None = Field(default=None, min_length=2, max_length=80)
    description: str | None = Field(default=None, max_length=1000)
    prompt_template: str | None = Field(default=None, max_length=4000)
    icon_color: str | None = Field(default=None, max_length=32)
    is_enabled: bool | None = None


class AISkillListOut(BaseModel):
    items: list[AISkillOut]
    total: int
    enabled_count: int


class AISkillRunRequest(BaseModel):
    meeting_id: str


class AISkillRunResult(BaseModel):
    skill_id: str
    skill_name: str
    meeting_id: str
    meeting_title: str
    generator: str
    highlights: list[str]
    generated_at: datetime


# --- Voice Agents ---
VoiceAgentScope = Literal["my", "team"]


class VoiceAgentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    scope: VoiceAgentScope
    template_type: str
    instructions: str
    greeting: str
    voice_profile: str
    language: str
    is_active: bool
    demo_runs_count: int
    created_at: datetime
    updated_at: datetime


class VoiceAgentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    scope: VoiceAgentScope = "my"
    template_type: str = Field(default="custom", max_length=80)
    instructions: str = Field(default="", max_length=4000)
    greeting: str = Field(default="Hello! Thanks for joining this call.", max_length=1000)
    voice_profile: str = Field(default="Nova (Neutral)", max_length=64)
    language: str = Field(default="English (US)", max_length=64)
    is_active: bool = True


class VoiceAgentUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    scope: VoiceAgentScope | None = None
    template_type: str | None = Field(default=None, max_length=80)
    instructions: str | None = Field(default=None, max_length=4000)
    greeting: str | None = Field(default=None, max_length=1000)
    voice_profile: str | None = Field(default=None, max_length=64)
    language: str | None = Field(default=None, max_length=64)
    is_active: bool | None = None
    increment_demo_runs: bool | None = None


class VoiceAgentListOut(BaseModel):
    items: list[VoiceAgentOut]
    total: int


# --- Scheduler Links ---
class SchedulerLinkOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    duration_minutes: int
    availability_window: str
    timezone: str
    auto_join_fred: bool
    is_active: bool
    description: str
    created_at: datetime
    updated_at: datetime


class SchedulerLinkCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    slug: str | None = Field(default=None, max_length=160)
    duration_minutes: int = Field(default=30, ge=5, le=240)
    availability_window: str = Field(default="Mon–Fri, 9:00 AM – 5:00 PM", max_length=160)
    timezone: str = Field(default="UTC", max_length=64)
    auto_join_fred: bool = True
    is_active: bool = True
    description: str = Field(default="", max_length=1000)


class SchedulerLinkUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    duration_minutes: int | None = Field(default=None, ge=5, le=240)
    availability_window: str | None = Field(default=None, max_length=160)
    timezone: str | None = Field(default=None, max_length=64)
    auto_join_fred: bool | None = None
    is_active: bool | None = None
    description: str | None = Field(default=None, max_length=1000)


class SchedulerLinkListOut(BaseModel):
    items: list[SchedulerLinkOut]
    total: int


# --- Team Members ---
TeamRole = Literal["admin", "member", "viewer"]
TeamStatus = Literal["active", "invited"]


class TeamMemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str
    role: TeamRole
    status: TeamStatus
    created_at: datetime
    updated_at: datetime


class TeamMemberCreate(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    name: str | None = Field(default=None, max_length=160)
    role: TeamRole = "member"


class TeamMemberUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    role: TeamRole | None = None
    status: TeamStatus | None = None


class TeamMemberListOut(BaseModel):
    items: list[TeamMemberOut]
    total: int


# --- Notifications ---
NotificationCategory = Literal["updates", "auto_fill", "status"]


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    body: str
    category: NotificationCategory
    action_label: str | None
    action_href: str | None
    is_read: bool
    created_at: datetime


class NotificationUpdate(BaseModel):
    is_read: bool


class NotificationListOut(BaseModel):
    items: list[NotificationOut]
    total: int
    unread_count: int


# --- Grounded Daily Brief, Meeting Prep & Workspace Analytics ---
class BriefMeetingSummaryItem(BaseModel):
    meeting_id: str
    title: str
    platform: str
    started_at: datetime
    duration_seconds: int
    overview: str | None
    open_tasks_count: int


class BriefTaskItem(BaseModel):
    task_id: str
    meeting_id: str
    meeting_title: str
    title: str
    owner_name: str | None
    priority: str
    status: str


class DailyBriefOut(BaseModel):
    generated_at: datetime
    source_notice: str
    total_meetings_analyzed: int
    open_tasks_count: int
    high_priority_tasks_count: int
    recent_meetings: list[BriefMeetingSummaryItem]
    priority_tasks: list[BriefTaskItem]
    key_decisions: list[str]
    top_topics: list[str]


class MeetingPrepItem(BaseModel):
    meeting_id: str
    title: str
    platform: str
    started_at: datetime
    duration_seconds: int
    participants: list[str]
    topics: list[str]
    overview: str | None
    talking_points: list[str]
    open_action_items: list[BriefTaskItem]


class MeetingPrepOut(BaseModel):
    generated_at: datetime
    source_notice: str
    items: list[MeetingPrepItem]


class TopicCountOut(BaseModel):
    topic: str
    count: int


class PlatformCountOut(BaseModel):
    platform: str
    count: int


class SpeakerMetricOverviewOut(BaseModel):
    speaker_label: str
    segments_count: int
    total_words: int
    meetings_count: int


class AnalyticsOverviewOut(BaseModel):
    generated_at: datetime
    source_notice: str
    total_meetings: int
    total_duration_minutes: int
    total_transcript_segments: int
    total_tasks: int
    completed_tasks: int
    open_tasks: int
    task_completion_rate: float
    top_topics: list[TopicCountOut]
    platforms: list[PlatformCountOut]
    top_speakers: list[SpeakerMetricOverviewOut]
