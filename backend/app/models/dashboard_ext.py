"""Phase 7 dashboard extension ORM models: AI Skills, Voice Agents, Scheduler Links, Team Members, Notifications."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.meeting import new_uuid, utc_now


class AISkill(Base):
    __tablename__ = "ai_skills"
    __table_args__ = (
        CheckConstraint("usage_count >= 0", name="ck_ai_skills_usage_nonneg"),
        Index("ix_ai_skills_category_enabled", "category", "is_enabled"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    slug: Mapped[str] = mapped_column(String(160), nullable=False, unique=True, index=True)
    category: Mapped[str] = mapped_column(String(80), nullable=False, default="Engineering")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    prompt_template: Mapped[str] = mapped_column(Text, nullable=False, default="")
    author: Mapped[str] = mapped_column(String(120), nullable=False, default="Fireflies")
    usage_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_custom: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    icon_color: Mapped[str] = mapped_column(String(32), nullable=False, default="#7C4DFF")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )


class VoiceAgent(Base):
    __tablename__ = "voice_agents"
    __table_args__ = (
        CheckConstraint("scope IN ('my', 'team')", name="ck_voice_agents_scope"),
        CheckConstraint("demo_runs_count >= 0", name="ck_voice_agents_runs_nonneg"),
        Index("ix_voice_agents_scope_active", "scope", "is_active"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    scope: Mapped[str] = mapped_column(String(16), nullable=False, default="my")
    template_type: Mapped[str] = mapped_column(String(80), nullable=False, default="custom")
    instructions: Mapped[str] = mapped_column(Text, nullable=False, default="")
    greeting: Mapped[str] = mapped_column(Text, nullable=False, default="")
    voice_profile: Mapped[str] = mapped_column(String(64), nullable=False, default="Nova (Neutral)")
    language: Mapped[str] = mapped_column(String(64), nullable=False, default="English (US)")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    demo_runs_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )


class SchedulerLink(Base):
    __tablename__ = "scheduler_links"
    __table_args__ = (
        CheckConstraint("duration_minutes >= 5 AND duration_minutes <= 240", name="ck_scheduler_duration"),
        Index("ix_scheduler_links_active", "is_active"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    slug: Mapped[str] = mapped_column(String(160), nullable=False, unique=True, index=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=30)
    availability_window: Mapped[str] = mapped_column(String(160), nullable=False, default="Mon–Fri, 9:00 AM – 5:00 PM")
    timezone: Mapped[str] = mapped_column(String(64), nullable=False, default="UTC")
    auto_join_fred: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )


class TeamMember(Base):
    __tablename__ = "team_members"
    __table_args__ = (
        CheckConstraint("role IN ('admin', 'member', 'viewer')", name="ck_team_members_role"),
        CheckConstraint("status IN ('active', 'invited')", name="ck_team_members_status"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="member")
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="invited")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (
        CheckConstraint("category IN ('updates', 'auto_fill', 'status')", name="ck_notifications_category"),
        Index("ix_notifications_read_created", "is_read", "created_at"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False, default="")
    category: Mapped[str] = mapped_column(String(32), nullable=False, default="updates")
    action_label: Mapped[str | None] = mapped_column(String(80), nullable=True)
    action_href: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)


class Channel(Base):
    __tablename__ = "channels"
    __table_args__ = (
        Index("ix_channels_name", "name"),
        Index("ix_channels_is_private", "is_private"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    name: Mapped[str] = mapped_column(String(80), nullable=False, unique=True)
    slug: Mapped[str] = mapped_column(String(96), nullable=False, unique=True, index=True)
    is_private: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_seed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )


class MeetingChannel(Base):
    __tablename__ = "meeting_channels"
    __table_args__ = (Index("ix_meeting_channels_channel_id", "channel_id"),)

    meeting_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("meetings.id", ondelete="CASCADE"), primary_key=True
    )
    channel_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("channels.id", ondelete="CASCADE"), primary_key=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)


class DemoRequest(Base):
    __tablename__ = "demo_requests"
    __table_args__ = (Index("ix_demo_requests_created_at", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    source: Mapped[str] = mapped_column(String(64), nullable=False, default="landing_modal")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utc_now)
