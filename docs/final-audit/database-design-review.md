# Database Design Review

## 1. Schema Summary (Verified on Fresh Migrated SQLite)

- **Relational Tables:** 25 application tables (+ `alembic_version`)
- **FTS5 Virtual Tables:** 4 (`fts_meetings`, `fts_transcript_segments`, `fts_summaries`, `fts_action_items`) synced by SQLite `AFTER INSERT / UPDATE / DELETE` triggers
- **Explicit Secondary Indexes:** 29
- **Migration Chain:** 7 explicit Alembic revisions (`0001_initial_schema` → `0007_security_sessions_and_audit`)

## 2. Core Assignment Entities & Cardinalities

- `meetings` (PK `id`, `version` for optimistic locking, `started_at`, `duration_ms`, `platform`, `status`, `has_source_timestamps`)
  - **M:N** `participants` via `meeting_participants` (composite PK `(meeting_id, participant_id)`, `ON DELETE CASCADE`)
  - **1:N** `transcript_segments` (`FK meeting_id → meetings.id ON DELETE CASCADE`, `CHECK(start_ms >= 0 AND end_ms >= start_ms)`, consistent millisecond units across all segments and playback sync)
  - **1:1** `summaries` (`UNIQUE meeting_id`, `FK → meetings.id ON DELETE CASCADE`, `version` for optimistic concurrency)
    - **1:N** `summary_sections` (`FK summary_id → summaries.id ON DELETE CASCADE`, ordered by `sort_order`)
  - **1:N** `action_items` (`FK meeting_id → meetings.id ON DELETE CASCADE`, `CHECK` constraints on `status` and `priority`, `version` for optimistic locking)
  - **M:N** `topics` via `meeting_topics` (`ON DELETE CASCADE`)
  - **M:N** `channels` via `meeting_channels` (`ON DELETE CASCADE` so deleting a channel preserves meetings)
  - **1:N** `meeting_media` (optional staged media metadata)
  - **1:N** `import_records` (`UNIQUE idempotency_key`, `sha256_checksum` preventing accidental duplicate transcript imports)
- **Workspace, AI & Security Tables:** `workspace_settings`, `chat_conversations`, `chat_messages`, `ai_skills`, `voice_agents`, `scheduler_links`, `team_members`, `notifications`, `demo_requests`, `auth_sessions`, `security_audit_logs`, `consumed_action_proposals`.

## 3. Data Integrity, Transactions & Playback Synchronization

- **Foreign Keys & WAL:** `journal_mode=WAL` is set once at controlled database initialization; every SQLite connection enforces `PRAGMA foreign_keys=ON`, `busy_timeout=5000`, and `synchronous=NORMAL`.
- **Transactional Imports:** Transcript parsing, meeting creation, segment insertion, extractive summary generation, and `import_records` logging execute atomically inside a single SQLAlchemy transaction.
- **Overlapping Transcript Segments:** `usePlaybackSync.ts` resolves overlapping `[start_ms, end_ms]` windows deterministically; untimed `.txt` imports set `has_source_timestamps=false` and disable playback analytics rather than fabricating timestamps.

## 4. Trade-Offs & Future Scalability

- SQLite + WAL is ideal for a single-instance modular monolith with zero external infrastructure dependencies, delivering fast local FTS5 full-text search.
- **Limitation:** SQLite does not support multi-instance horizontal writes. Production horizontal scaling would migrate `DATABASE_URL` to PostgreSQL with `pg_trgm` / `tsvector` search while keeping SQLAlchemy 2.0 ORM models and Alembic migrations intact.
