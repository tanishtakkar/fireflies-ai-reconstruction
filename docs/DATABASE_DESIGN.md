# Database Design

## 1. Relational Schema (12 Normalized Tables)

All timestamps are stored in **UTC**. Transcript timing and meeting durations use **integer milliseconds** (`start_ms`, `end_ms`, `duration_ms`, `source_timestamp_ms`) to prevent floating-point drift.

```mermaid
erDiagram
    MEETINGS ||--o{ MEETING_PARTICIPANTS : "has"
    PARTICIPANTS ||--o{ MEETING_PARTICIPANTS : "attends"
    MEETINGS ||--o{ TRANSCRIPT_SEGMENTS : "contains"
    PARTICIPANTS ||--o{ TRANSCRIPT_SEGMENTS : "speaks"
    MEETINGS ||--o| SUMMARIES : "has"
    SUMMARIES ||--o{ SUMMARY_SECTIONS : "sections"
    MEETINGS ||--o{ ACTION_ITEMS : "generates"
    PARTICIPANTS ||--o{ ACTION_ITEMS : "assigned_to"
    MEETINGS ||--o{ MEETING_TOPICS : "tagged"
    TOPICS ||--o{ MEETING_TOPICS : "topic"
    MEETINGS ||--o{ MEETING_MEDIA : "attachments"
    MEETINGS ||--o| IMPORT_RECORDS : "imported_via"

    MEETINGS {
        string id PK
        string title "NOT NULL"
        text description "NULL"
        string status "NOT NULL"
        string platform "NOT NULL"
        datetime started_at "NOT NULL UTC"
        integer duration_ms "NOT NULL DEFAULT 0"
        string language "NOT NULL DEFAULT en"
        integer version "NOT NULL DEFAULT 1"
        datetime created_at "NOT NULL UTC"
        datetime updated_at "NOT NULL UTC"
    }

    PARTICIPANTS {
        string id PK
        string display_name "NOT NULL"
        string email "NULL UNIQUE"
        string avatar_color "NOT NULL"
        datetime created_at "NOT NULL UTC"
    }

    MEETING_PARTICIPANTS {
        string meeting_id PK,FK "ON DELETE CASCADE"
        string participant_id PK,FK "ON DELETE CASCADE"
        string role "NOT NULL"
        integer talk_time_ms "NOT NULL DEFAULT 0"
    }

    TRANSCRIPT_SEGMENTS {
        string id PK
        string meeting_id FK "NOT NULL ON DELETE CASCADE"
        string participant_id FK "NULL ON DELETE SET NULL"
        string speaker_label "NOT NULL"
        integer sequence_index "NOT NULL"
        integer start_ms "NOT NULL CHECK >= 0"
        integer end_ms "NOT NULL CHECK >= start_ms"
        boolean has_source_timestamps "NOT NULL DEFAULT 1"
        text text "NOT NULL"
        float confidence "NULL"
        boolean is_edited "NOT NULL DEFAULT 0"
        integer version "NOT NULL DEFAULT 1"
        datetime updated_at "NOT NULL UTC"
    }

    SUMMARIES {
        string id PK
        string meeting_id FK "NOT NULL UNIQUE ON DELETE CASCADE"
        text overview "NOT NULL"
        text keywords_json "NOT NULL DEFAULT []"
        string model_label "NOT NULL DEFAULT local-extractive"
        integer version "NOT NULL DEFAULT 1"
        datetime updated_at "NOT NULL UTC"
    }

    SUMMARY_SECTIONS {
        string id PK
        string summary_id FK "NOT NULL ON DELETE CASCADE"
        string section_type "NOT NULL"
        string title "NOT NULL"
        text content "NOT NULL"
        integer start_ms "NULL"
        integer sort_order "NOT NULL"
    }

    ACTION_ITEMS {
        string id PK
        string meeting_id FK "NOT NULL ON DELETE CASCADE"
        string assignee_participant_id FK "NULL ON DELETE SET NULL"
        string assignee_name "NULL"
        text title "NOT NULL"
        string status "NOT NULL DEFAULT open"
        string priority "NOT NULL DEFAULT medium"
        date due_date "NULL"
        integer source_timestamp_ms "NULL"
        integer version "NOT NULL DEFAULT 1"
        datetime created_at "NOT NULL UTC"
        datetime updated_at "NOT NULL UTC"
    }

    TOPICS {
        string id PK
        string name "NOT NULL UNIQUE"
        string slug "NOT NULL UNIQUE"
        string color "NOT NULL"
    }

    MEETING_TOPICS {
        string meeting_id PK,FK "ON DELETE CASCADE"
        string topic_id PK,FK "ON DELETE CASCADE"
    }

    MEETING_MEDIA {
        string id PK
        string meeting_id FK "NOT NULL ON DELETE CASCADE"
        string storage_key "NOT NULL UNIQUE"
        string original_filename "NOT NULL"
        string mime_type "NOT NULL"
        integer file_size_bytes "NOT NULL"
        string sha256_checksum "NOT NULL"
        integer duration_ms "NULL"
        datetime created_at "NOT NULL UTC"
    }

    IMPORT_RECORDS {
        string id PK
        string meeting_id FK "NULL UNIQUE ON DELETE SET NULL"
        string idempotency_key "NULL UNIQUE"
        string source_format "NOT NULL"
        string original_filename "NULL"
        string sha256_checksum "NOT NULL"
        string status "NOT NULL"
        integer segment_count "NOT NULL DEFAULT 0"
        text error_message "NULL"
        datetime created_at "NOT NULL UTC"
    }

    WORKSPACE_SETTINGS {
        string id PK "singleton default"
        string user_name "NOT NULL"
        string user_email "NOT NULL"
        string role "NULL"
        string job_title "NULL"
        string plan_tier "NOT NULL DEFAULT free"
        boolean onboarding_completed "NOT NULL DEFAULT 0"
        integer onboarding_step "NOT NULL DEFAULT 1"
        text selected_features_json "NOT NULL DEFAULT []"
        text meeting_prefs_json "NOT NULL DEFAULT {}"
        text connected_integrations_json "NOT NULL DEFAULT []"
        integer version "NOT NULL DEFAULT 1"
        datetime updated_at "NOT NULL UTC"
    }
```

## 2. Indexes & Constraints

- `uq_segments_meeting_seq`: `UNIQUE (meeting_id, sequence_index)` — deterministic transcript ordering.
- `ix_segments_meeting_start`: `INDEX (meeting_id, start_ms)` — fast playback seek & range queries.
- `uq_summary_sections_order`: `UNIQUE (summary_id, sort_order)` — deterministic section order.
- `ix_meetings_started_desc`: `INDEX (started_at DESC)` — fast library sorting/pagination.
- `ix_action_items_meeting_status`: `INDEX (meeting_id, status)` — fast task filtering.
- `uq_import_records_idempotency`: `UNIQUE (idempotency_key)` — prevents duplicate imports on retries.

## 3. Optimistic Concurrency Strategy

Editable entities (`meetings`, `transcript_segments`, `summaries`, `action_items`, `workspace_settings`) include an integer `version` column initialized to `1`. Updates check `WHERE id = :id AND version = :expected_version` and increment `version = version + 1`. Zero affected rows raises `ConflictError` (`409 Conflict`).

## 4. Full-Text Search (FTS5 + Triggers + Fallback)

- Alembic migrations create FTS5 virtual tables (`fts_meetings`, `fts_transcript_segments`, `fts_summaries`, `fts_action_items`) synced via SQLite `AFTER INSERT / UPDATE / DELETE` triggers.
- `SearchService` uses `MATCH`, `bm25()`, and `snippet()` when FTS5 is available and falls back to parameterized `LOWER(col) LIKE :pattern` queries otherwise.

## 5. Migrations & Future Multi-Tenancy

- All schema evolution is managed strictly via **Alembic** (`alembic upgrade head`)—never `Base.metadata.create_all()` in production.
- **Future Multi-Tenancy Boundary:** Adding multi-tenancy later requires introducing a `workspaces` table, adding `workspace_id` FK to root tables (`meetings`, `participants`, `topics`, `import_records`, `workspace_settings`), adding tenant-scoped composite indexes, and injecting `workspace_id` via auth dependencies.
