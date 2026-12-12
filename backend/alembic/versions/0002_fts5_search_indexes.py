"""Create SQLite FTS5 virtual tables and synchronization triggers.

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-12
"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op
from sqlalchemy import text

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _fts5_supported() -> bool:
    conn = op.get_bind()
    opts = [str(row[0]).upper() for row in conn.execute(text("PRAGMA compile_options")).fetchall()]
    return any("FTS5" in opt for opt in opts)


def upgrade() -> None:
    if not _fts5_supported():
        return

    # 1. Meetings FTS5
    op.execute(
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS fts_meetings USING fts5(
            entity_id UNINDEXED,
            title,
            description,
            tokenize='unicode61'
        );
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_meetings_fts_ai AFTER INSERT ON meetings BEGIN
            INSERT INTO fts_meetings(entity_id, title, description)
            VALUES (NEW.id, NEW.title, COALESCE(NEW.description, ''));
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_meetings_fts_au AFTER UPDATE ON meetings BEGIN
            DELETE FROM fts_meetings WHERE entity_id = OLD.id;
            INSERT INTO fts_meetings(entity_id, title, description)
            VALUES (NEW.id, NEW.title, COALESCE(NEW.description, ''));
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_meetings_fts_ad AFTER DELETE ON meetings BEGIN
            DELETE FROM fts_meetings WHERE entity_id = OLD.id;
        END;
        """
    )

    # 2. Transcript Segments FTS5
    op.execute(
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS fts_transcript_segments USING fts5(
            entity_id UNINDEXED,
            meeting_id UNINDEXED,
            start_ms UNINDEXED,
            speaker_label,
            text,
            tokenize='unicode61'
        );
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_segments_fts_ai AFTER INSERT ON transcript_segments BEGIN
            INSERT INTO fts_transcript_segments(entity_id, meeting_id, start_ms, speaker_label, text)
            VALUES (NEW.id, NEW.meeting_id, NEW.start_ms, NEW.speaker_label, NEW.text);
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_segments_fts_au AFTER UPDATE ON transcript_segments BEGIN
            DELETE FROM fts_transcript_segments WHERE entity_id = OLD.id;
            INSERT INTO fts_transcript_segments(entity_id, meeting_id, start_ms, speaker_label, text)
            VALUES (NEW.id, NEW.meeting_id, NEW.start_ms, NEW.speaker_label, NEW.text);
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_segments_fts_ad AFTER DELETE ON transcript_segments BEGIN
            DELETE FROM fts_transcript_segments WHERE entity_id = OLD.id;
        END;
        """
    )

    # 3. Summaries FTS5
    op.execute(
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS fts_summaries USING fts5(
            entity_id UNINDEXED,
            meeting_id UNINDEXED,
            overview,
            keywords,
            tokenize='unicode61'
        );
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_summaries_fts_ai AFTER INSERT ON summaries BEGIN
            INSERT INTO fts_summaries(entity_id, meeting_id, overview, keywords)
            VALUES (NEW.id, NEW.meeting_id, NEW.overview, NEW.keywords_json);
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_summaries_fts_au AFTER UPDATE ON summaries BEGIN
            DELETE FROM fts_summaries WHERE entity_id = OLD.id;
            INSERT INTO fts_summaries(entity_id, meeting_id, overview, keywords)
            VALUES (NEW.id, NEW.meeting_id, NEW.overview, NEW.keywords_json);
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_summaries_fts_ad AFTER DELETE ON summaries BEGIN
            DELETE FROM fts_summaries WHERE entity_id = OLD.id;
        END;
        """
    )

    # 4. Action Items FTS5
    op.execute(
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS fts_action_items USING fts5(
            entity_id UNINDEXED,
            meeting_id UNINDEXED,
            title,
            assignee_name,
            tokenize='unicode61'
        );
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_tasks_fts_ai AFTER INSERT ON action_items BEGIN
            INSERT INTO fts_action_items(entity_id, meeting_id, title, assignee_name)
            VALUES (NEW.id, NEW.meeting_id, NEW.title, COALESCE(NEW.assignee_name, ''));
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_tasks_fts_au AFTER UPDATE ON action_items BEGIN
            DELETE FROM fts_action_items WHERE entity_id = OLD.id;
            INSERT INTO fts_action_items(entity_id, meeting_id, title, assignee_name)
            VALUES (NEW.id, NEW.meeting_id, NEW.title, COALESCE(NEW.assignee_name, ''));
        END;
        """
    )
    op.execute(
        """
        CREATE TRIGGER IF NOT EXISTS trg_tasks_fts_ad AFTER DELETE ON action_items BEGIN
            DELETE FROM fts_action_items WHERE entity_id = OLD.id;
        END;
        """
    )


def downgrade() -> None:
    for trig in (
        "trg_meetings_fts_ai",
        "trg_meetings_fts_au",
        "trg_meetings_fts_ad",
        "trg_segments_fts_ai",
        "trg_segments_fts_au",
        "trg_segments_fts_ad",
        "trg_summaries_fts_ai",
        "trg_summaries_fts_au",
        "trg_summaries_fts_ad",
        "trg_tasks_fts_ai",
        "trg_tasks_fts_au",
        "trg_tasks_fts_ad",
    ):
        op.execute(f"DROP TRIGGER IF EXISTS {trig};")

    for tbl in (
        "fts_meetings",
        "fts_transcript_segments",
        "fts_summaries",
        "fts_action_items",
    ):
        op.execute(f"DROP TABLE IF EXISTS {tbl};")
