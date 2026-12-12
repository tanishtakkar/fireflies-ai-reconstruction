"""Add persistent channels and meeting_channels tables for Meetings Library.

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-12
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0005"
down_revision: Union[str, None] = "0004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "channels",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(80), nullable=False, unique=True),
        sa.Column("slug", sa.String(96), nullable=False, unique=True),
        sa.Column("is_private", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_seed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_channels_name", "channels", ["name"])
    op.create_index("ix_channels_slug", "channels", ["slug"])
    op.create_index("ix_channels_is_private", "channels", ["is_private"])

    op.create_table(
        "meeting_channels",
        sa.Column(
            "meeting_id",
            sa.String(36),
            sa.ForeignKey("meetings.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "channel_id",
            sa.String(36),
            sa.ForeignKey("channels.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_meeting_channels_channel_id", "meeting_channels", ["channel_id"])


def downgrade() -> None:
    op.drop_index("ix_meeting_channels_channel_id", table_name="meeting_channels")
    op.drop_table("meeting_channels")
    op.drop_index("ix_channels_is_private", table_name="channels")
    op.drop_index("ix_channels_slug", table_name="channels")
    op.drop_index("ix_channels_name", table_name="channels")
    op.drop_table("channels")
