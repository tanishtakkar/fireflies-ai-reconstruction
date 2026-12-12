"""Add Phase 7 dashboard extension tables (ai_skills, voice_agents, scheduler_links, team_members, notifications).

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-12
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "ai_skills",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("slug", sa.String(160), nullable=False, unique=True),
        sa.Column("category", sa.String(80), nullable=False, server_default="Engineering"),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("prompt_template", sa.Text(), nullable=False, server_default=""),
        sa.Column("author", sa.String(120), nullable=False, server_default="Fireflies"),
        sa.Column("usage_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("is_custom", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("icon_color", sa.String(32), nullable=False, server_default="#7C4DFF"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("usage_count >= 0", name="ck_ai_skills_usage_nonneg"),
    )
    op.create_index("ix_ai_skills_slug", "ai_skills", ["slug"], unique=True)
    op.create_index("ix_ai_skills_category_enabled", "ai_skills", ["category", "is_enabled"])

    op.create_table(
        "voice_agents",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("scope", sa.String(16), nullable=False, server_default="my"),
        sa.Column("template_type", sa.String(80), nullable=False, server_default="custom"),
        sa.Column("instructions", sa.Text(), nullable=False, server_default=""),
        sa.Column("greeting", sa.Text(), nullable=False, server_default=""),
        sa.Column("voice_profile", sa.String(64), nullable=False, server_default="Nova (Neutral)"),
        sa.Column("language", sa.String(64), nullable=False, server_default="English (US)"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("demo_runs_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("scope IN ('my', 'team')", name="ck_voice_agents_scope"),
        sa.CheckConstraint("demo_runs_count >= 0", name="ck_voice_agents_runs_nonneg"),
    )
    op.create_index("ix_voice_agents_scope_active", "voice_agents", ["scope", "is_active"])

    op.create_table(
        "scheduler_links",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("slug", sa.String(160), nullable=False, unique=True),
        sa.Column("duration_minutes", sa.Integer(), nullable=False, server_default="30"),
        sa.Column("availability_window", sa.String(160), nullable=False, server_default="Mon–Fri, 9:00 AM – 5:00 PM"),
        sa.Column("timezone", sa.String(64), nullable=False, server_default="UTC"),
        sa.Column("auto_join_fred", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("duration_minutes >= 5 AND duration_minutes <= 240", name="ck_scheduler_duration"),
    )
    op.create_index("ix_scheduler_links_slug", "scheduler_links", ["slug"], unique=True)
    op.create_index("ix_scheduler_links_active", "scheduler_links", ["is_active"])

    op.create_table(
        "team_members",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("role", sa.String(32), nullable=False, server_default="member"),
        sa.Column("status", sa.String(32), nullable=False, server_default="invited"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("role IN ('admin', 'member', 'viewer')", name="ck_team_members_role"),
        sa.CheckConstraint("status IN ('active', 'invited')", name="ck_team_members_status"),
    )
    op.create_index("ix_team_members_email", "team_members", ["email"], unique=True)

    op.create_table(
        "notifications",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("body", sa.Text(), nullable=False, server_default=""),
        sa.Column("category", sa.String(32), nullable=False, server_default="updates"),
        sa.Column("action_label", sa.String(80), nullable=True),
        sa.Column("action_href", sa.String(255), nullable=True),
        sa.Column("is_read", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("category IN ('updates', 'auto_fill', 'status')", name="ck_notifications_category"),
    )
    op.create_index("ix_notifications_read_created", "notifications", ["is_read", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_notifications_read_created", table_name="notifications")
    op.drop_table("notifications")

    op.drop_index("ix_team_members_email", table_name="team_members")
    op.drop_table("team_members")

    op.drop_index("ix_scheduler_links_active", table_name="scheduler_links")
    op.drop_index("ix_scheduler_links_slug", table_name="scheduler_links")
    op.drop_table("scheduler_links")

    op.drop_index("ix_voice_agents_scope_active", table_name="voice_agents")
    op.drop_table("voice_agents")

    op.drop_index("ix_ai_skills_category_enabled", table_name="ai_skills")
    op.drop_index("ix_ai_skills_slug", table_name="ai_skills")
    op.drop_table("ai_skills")
