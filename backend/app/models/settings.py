from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.meeting import utc_now


class WorkspaceSettings(Base):
    __tablename__ = "workspace_settings"
    __table_args__ = (
        CheckConstraint("onboarding_step >= 1 AND onboarding_step <= 5", name="ck_ws_step_range"),
        CheckConstraint("plan_tier = 'free'", name="ck_ws_plan_free"),
    )

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default="default")
    user_name: Mapped[str] = mapped_column(String(160), nullable=False, default="Alex Morgan")
    user_email: Mapped[str] = mapped_column(
        String(255), nullable=False, default="alex.morgan@demo.fireflies.local"
    )
    role: Mapped[str | None] = mapped_column(String(80), nullable=True)
    job_title: Mapped[str | None] = mapped_column(String(120), nullable=True)
    plan_tier: Mapped[str] = mapped_column(String(32), nullable=False, default="free")
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    onboarding_step: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    selected_features_json: Mapped[str] = mapped_column(Text, nullable=False, default='["notetaker"]')
    meeting_prefs_json: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default='{"unlimitedFreeTranscripts": true, "joinRule": "all_web_conf", "recapRecipients": "everyone_on_invite"}',
    )
    connected_integrations_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    promo_banner_dismissed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    assistant_banner_dismissed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    checklist_completed_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )
