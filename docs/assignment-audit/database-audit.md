# Database Engineering Audit

> **Active Runtime Database:** **CONNECTED** (`sqlite:///./data/fireflies.db` → `backend/data/fireflies.db`)
> **Isolated Migration Test Database:** **CONNECTED & VERIFIED** (`scratch/audit_isolated_migration.db`, cleaned up after test)
> **Active Alembic Revision:** `0004` (`0004_askfred_chat_tables`)

---

## 1. Connectivity, Lifecycle & Pragmas

Verified directly against live `backend/data/fireflies.db` (read-only) and via `GET /api/v1/ready`:
- `SELECT 1`: **PASS** (`1`)
- SQLite version: `3.45.3`
- FTS5 extension available: **`true`**
- Runtime Pragmas:
  - `journal_mode`: **`wal`** (configured once during startup `init_sqlite_database`, not repeated on checkout)
  - `foreign_keys`: **`1` (`ON`)** (enforced on every SQLAlchemy connection via `connect` event listener)
  - `busy_timeout`: **`5000` ms**
  - `synchronous`: **`1` (`NORMAL`)**
- FastAPI Dependency Injection: `get_db` yields a synchronous SQLAlchemy 2.0 `Session` per request and closes it in `finally` (`backend/app/api/deps.py`).
- Transactions & Rollback: Multi-record operations (e.g., transcript import creating meeting + participants + segments + summary + import record) execute in an atomic transaction; malformed inputs roll back cleanly (verified by `pytest`).

---

## 2. Schema Inventory & Relationships (Live SQLite DDL)

### Core Assignment Tables (12 Tables — Migrations `0001` & `0002`)
| Table | Primary Key | Foreign Keys (Cascade) | Key Indexes / Constraints | Live Row Count |
| :--- | :--- | :--- | :--- | :---: |
| `meetings` | `id` (UUID) | — | `started_at`, `status`, `CHECK(duration_ms >= 0)`, `version` | 6 (3 seeded + 3 preserved user) |
| `participants` | `id` (UUID) | — | Unique `email` (where not null) | 10 |
| `meeting_participants` | `(meeting_id, participant_id)` | `meetings.id` (`CASCADE`), `participants.id` (`CASCADE`) | Composite PK | 12 |
| `transcript_segments` | `id` (UUID) | `meetings.id` (`CASCADE`), `participants.id` (`SET NULL`) | `(meeting_id, sequence_index)`, `(meeting_id, start_ms)`, `CHECK(start_ms >= 0 AND end_ms >= start_ms)`, `version` | 51 |
| `summaries` | `id` (UUID) | `meetings.id` (`CASCADE`) | Unique `meeting_id` (1:1), `version` | 6 |
| `summary_sections` | `id` (UUID) | `summaries.id` (`CASCADE`) | `(summary_id, sort_order)` | 18 |
| `action_items` | `id` (UUID) | `meetings.id` (`CASCADE`), `participants.id` (`SET NULL`) | `(meeting_id, status)`, `CHECK(status IN ...)`, `CHECK(priority IN ...)`, `version` | 8 |
| `topics` | `id` (UUID) | — | Unique `slug` | 14 |
| `meeting_topics` | `(meeting_id, topic_id)` | `meetings.id` (`CASCADE`), `topics.id` (`CASCADE`) | Composite PK | 10 |
| `workspace_settings` | `id` (`"default"`) | — | Single-row workspace config, `version` | 1 |
| `meeting_media` | `id` (UUID) | `meetings.id` (`CASCADE`) | Optional media attachment metadata | 0 |
| `import_records` | `id` (UUID) | `meetings.id` (`SET NULL`) | Unique `idempotency_key`, `sha256_checksum` | 3 |

### FTS5 Full-Text Search Virtual Tables (Migration `0002`)
- `meetings_fts`, `transcript_segments_fts`, `summaries_fts`, `action_items_fts` — kept synchronized automatically via `AFTER INSERT`, `AFTER UPDATE`, and `AFTER DELETE` SQLite triggers.

### Extended Dashboard & AskFred Tables (7 Tables — Migrations `0003` & `0004`)
- `ai_skills` (2 rows), `voice_agents` (2 rows), `scheduler_links` (1 row), `team_members` (1 row), `notifications` (2 rows), `chat_conversations` (3 user rows), `chat_messages` (FK `chat_conversations.id` `CASCADE`).

---

## 3. Entity Relationship Diagram (Actual Implemented Schema)

```mermaid
erDiagram
    MEETINGS ||--o{ MEETING_PARTICIPANTS : has
    PARTICIPANTS ||--o{ MEETING_PARTICIPANTS : attends
    MEETINGS ||--o{ TRANSCRIPT_SEGMENTS : contains
    PARTICIPANTS |o--o{ TRANSCRIPT_SEGMENTS : speaks
    MEETINGS ||--o| SUMMARIES : has_one
    SUMMARIES ||--o{ SUMMARY_SECTIONS : ordered_sections
    MEETINGS ||--o{ ACTION_ITEMS : produces
    PARTICIPANTS |o--o{ ACTION_ITEMS : assigned_to
    MEETINGS ||--o{ MEETING_TOPICS : tagged_with
    TOPICS ||--o{ MEETING_TOPICS : categorizes
    MEETINGS ||--o{ MEETING_MEDIA : attaches
    MEETINGS |o--o{ IMPORT_RECORDS : created_by
    CHAT_CONVERSATIONS ||--o{ CHAT_MESSAGES : contains
```

---

## 4. Referential Integrity & Orphan Audit (Live SQL)

Executed directly on `backend/data/fireflies.db`:
- `PRAGMA foreign_key_check`: **0 violations**
- `transcript_segments` without valid `meeting_id`: **0**
- `summaries` without valid `meeting_id`: **0**
- `summary_sections` without valid `summary_id`: **0**
- `action_items` without valid `meeting_id`: **0**
- `chat_messages` without valid `conversation_id`: **0**

---

## 5. Isolated Migration & Idempotent Seed Verification

Executed on clean temporary SQLite file `scratch/audit_isolated_migration.db` (live DB untouched):
1. `alembic upgrade head` → **Exit 0** (applied `0001` → `0002` → `0003` → `0004`)
2. `alembic downgrade base` → **Exit 0** (clean full teardown)
3. `alembic upgrade head` → **Exit 0** (clean re-application)
4. `seed_database(db)` Run 1 → `{"created_meetings": 3, "created_segments": 15, "created_tasks": 7}`
5. `seed_database(db)` Run 2 → `{"created_meetings": 0, "created_segments": 0, "created_tasks": 0}` (**100% idempotent**)
6. `test_safe_seed_pruning_preserves_user_created_records` → **PASS** (deterministic UUIDv5 provenance strictly isolates demo seeds from user-created records).
