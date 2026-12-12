from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.meeting import new_uuid, utc_now

if TYPE_CHECKING:
    from app.models.meeting import Meeting


class Summary(Base):
    __tablename__ = "summaries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    meeting_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("meetings.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    overview: Mapped[str] = mapped_column(Text, nullable=False, default="")
    keywords_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    model_label: Mapped[str] = mapped_column(
        String(64), nullable=False, default="local-extractive-demo"
    )
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )

    meeting: Mapped[Meeting] = relationship(back_populates="summary")
    sections: Mapped[list[SummarySection]] = relationship(
        back_populates="summary",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="SummarySection.sort_order",
    )


class SummarySection(Base):
    __tablename__ = "summary_sections"
    __table_args__ = (
        UniqueConstraint("summary_id", "sort_order", name="uq_summary_sections_order"),
        CheckConstraint(
            "section_type IN ('key_points', 'chapter', 'decision', 'question')",
            name="ck_summary_sections_type_valid",
        ),
        CheckConstraint("sort_order >= 0", name="ck_summary_sections_sort_nonneg"),
        CheckConstraint("start_ms IS NULL OR start_ms >= 0", name="ck_summary_sections_start_nonneg"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    summary_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("summaries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_type: Mapped[str] = mapped_column(String(32), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    start_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False)

    summary: Mapped[Summary] = relationship(back_populates="sections")
