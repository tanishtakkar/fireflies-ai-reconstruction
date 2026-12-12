from __future__ import annotations

from sqlalchemy import func, select, text

from app.core.config import Settings
from app.core.database import build_session_factory, init_sqlite_database
from app.models.meeting import Meeting
from app.models.summary import Summary
from app.models.task import ActionItem
from app.models.transcript import TranscriptSegment
from app.search.search_engine import WorkspaceSearchEngine
from app.seed import seed_database


def test_idempotent_seed_populates_8_meetings_with_15_plus_segments(migrated_db_url: str) -> None:
    settings = Settings(app_env="test", database_url=migrated_db_url)
    engine, factory = build_session_factory(settings)
    init_sqlite_database(engine, migrated_db_url)

    try:
        with factory() as db:
            first = seed_database(db)
            assert first["created_meetings"] == 8
            assert first["created_segments"] >= 120

            # Run seed a second time -> ZERO duplicates
            second = seed_database(db)
            assert second["created_meetings"] == 0
            assert second["created_segments"] == 0
            assert second["created_tasks"] == 0

            meetings = list(db.scalars(select(Meeting)).all())
            assert len(meetings) == 8
            for m in meetings:
                seg_count = db.scalar(
                    select(func.count()).select_from(TranscriptSegment).where(
                        TranscriptSegment.meeting_id == m.id
                    )
                )
                assert int(seg_count or 0) >= 15
    finally:
        engine.dispose()


def test_fts5_trigger_sync_and_cascade_delete_and_like_fallback(migrated_db_url: str) -> None:
    settings = Settings(app_env="test", database_url=migrated_db_url)
    engine, factory = build_session_factory(settings)
    init_sqlite_database(engine, migrated_db_url)

    try:
        with factory() as db:
            seed_database(db)
            search = WorkspaceSearchEngine(db)

            # 1. FTS5 search finds seeded transcript term
            hits, engine_name = search.search("Northstar", scope="all")
            assert engine_name == "fts5"
            assert len(hits) > 0

            # 2. LIKE fallback returns matching hits too
            like_hits, like_engine = search.search(
                "Northstar", scope="all", force_like_fallback=True
            )
            assert like_engine == "like_fallback"
            assert len(like_hits) > 0

            # 3. Updating a segment synchronizes FTS5 immediately via trigger
            seg = db.scalar(select(TranscriptSegment).limit(1))
            assert seg is not None
            seg.text = "UniqueQuasarToken9988 verified in staging"
            db.commit()

            updated_hits, _ = search.search("UniqueQuasarToken9988", scope="transcripts")
            assert len(updated_hits) == 1
            assert updated_hits[0].entity_id == seg.id

            # 4. Cascade delete removes segments, summary, tasks, AND FTS5 rows
            target_meeting_id = seg.meeting_id
            meeting = db.get(Meeting, target_meeting_id)
            assert meeting is not None
            db.delete(meeting)
            db.commit()

            remaining_segs = db.scalar(
                select(func.count()).select_from(TranscriptSegment).where(
                    TranscriptSegment.meeting_id == target_meeting_id
                )
            )
            remaining_sum = db.scalar(
                select(func.count()).select_from(Summary).where(
                    Summary.meeting_id == target_meeting_id
                )
            )
            remaining_tasks = db.scalar(
                select(func.count()).select_from(ActionItem).where(
                    ActionItem.meeting_id == target_meeting_id
                )
            )
            remaining_fts = db.execute(
                text("SELECT count(*) FROM fts_transcript_segments WHERE meeting_id = :mid"),
                {"mid": target_meeting_id},
            ).scalar_one()

            assert remaining_segs == 0
            assert remaining_sum == 0
            assert remaining_tasks == 0
            assert remaining_fts == 0
    finally:
        engine.dispose()
