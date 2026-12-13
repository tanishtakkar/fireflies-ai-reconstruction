# Sample Data & Database Seeding Audit

## Fresh Isolated SQLite Verification

Executed against a genuinely empty temporary SQLite database (`DATABASE_URL=sqlite:///<temp>/fresh_audit.db`):

1. `python -m alembic upgrade head` — **PASS** (applied revisions `0001` through `0007` cleanly).
2. First execution of `python -m app.seed`:
   - `{"created_meetings": 3, "created_segments": 15, "created_tasks": 7}`
3. Second execution of `python -m app.seed` (idempotency test):
   - `{"created_meetings": 0, "created_segments": 0, "created_tasks": 0}`

## Integrity & Pragmas

- `PRAGMA journal_mode` = `wal`
- `PRAGMA integrity_check` = `ok`
- `PRAGMA foreign_key_check` = `0` violations
- **Idempotency:** Deterministic UUIDv5 keys guarantee zero duplicates on repeated runs and never overwrite or delete user-created records.

## Seeded Sample Meetings Completeness

| Meeting Title | Platform | Duration | Segments | Distinct Speakers | Participants | Summaries | Summary Sections | Action Items | Topics |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Product Strategy Review** | `google_meet` | `73,000 ms` | 5 | 3 | 3 | 1 | 4 | 3 | 2 |
| **Engineering Sprint Planning** | `zoom` | `78,000 ms` | 5 | 3 | 3 | 1 | 4 | 2 | 2 |
| **Investor Update** | `zoom` | `77,000 ms` | 5 | 3 | 3 | 1 | 4 | 2 | 2 |
| **Totals** | — | — | **15** | — | **9 links (6 unique)** | **3** | **12** | **7** | **6** |

## Extended Workspace Seed Records

- `ai_skills`: 2
- `voice_agents`: 2
- `scheduler_links`: 1
- `team_members`: 1
- `notifications`: 2
- `workspace_settings`: 1
- FTS5 shadow indexes synced automatically via triggers (`fts_meetings`: 3, `fts_transcript_segments`: 15, `fts_summaries`: 3, `fts_action_items`: 7).
