# Test Strategy

## 1. Four-Layer Testing Pyramid

| Layer | Location | Tooling | Focus |
| :---: | :--- | :--- | :--- |
| **1. Unit** | `backend/tests/unit/` | `pytest` | Pure domain invariants, `TXT`/`VTT`/`JSON` parsers, overlapping interval lookup, WPM/talk-time math, plain-text no-timestamp guard, extractive summary generator. |
| **2. Integration** | `backend/tests/integration/` | `pytest` + isolated SQLite DB | SQLite pragmas (`WAL`, `foreign_keys`, `busy_timeout`, `synchronous`), fresh `alembic upgrade head`, idempotent `seed.py`, cascade deletes, atomic import rollback, FTS5 trigger sync after edit/delete, `LIKE` fallback parity, optimistic concurrency `ConflictError`, staged media cleanup & orphan reconciliation. |
| **3. API** | `backend/tests/api/` | `pytest` + FastAPI `TestClient` | `/api/v1/health`, `/api/v1/ready`, full CRUD contracts, pagination/sorting/filtering, `Idempotency-Key` replay (`201` -> `200`), `409 Conflict`, `413`/`415`/`422` standardized error envelope + `X-Request-ID`, export downloads. |
| **4. Frontend & E2E** | `frontend/` + Browser QA | `tsc --noEmit`, `eslint`, `next build`, `check:contracts`, browser E2E | Strict TypeScript, OpenAPI contract drift check, visual parity vs. 14 primary PNGs, responsive checks (375/768/1280/1440px), full user flows & persistence across reload/restart. |

## 2. Phase 1 Foundation Verification Suite

- `backend/.venv/Scripts/python.exe -m pytest` verifies:
  1. `GET /api/v1/health` returns `200 OK` + `X-Request-ID` header.
  2. `GET /api/v1/ready` returns `200 OK` with `database_ok: true`, `fts5_available: true`, and verified pragmas.
  3. SQLite pragma verification (`journal_mode == "wal"` on file DB, `foreign_keys == 1`, `busy_timeout == 5000`, `synchronous == 1`).
  4. Global error handler returns standardized JSON envelope with `request_id` on `404` / `422`.
- `frontend/`:
  1. `npm run check:contracts` confirms `api-types.generated.ts` matches `backend/openapi.json`.
  2. `npm run typecheck` (`tsc --noEmit`).
  3. `npm run lint`.
  4. `npm run build`.

## 3. Critical-Path Regression Suite (Phases 4–6)

1. Fresh DB migration + double-run idempotent seed.
2. Create meeting -> edit metadata (with `version` check) -> delete meeting (cascades verified).
3. Import `.vtt` with overlapping speakers -> verify active segment sync & valid WPM/talk-time -> edit segment -> verify FTS5 search finds updated text.
4. Import plain `.txt` without timestamps -> verify analytics show `"Unavailable (no source timestamps)"`.
5. Retry import with same `Idempotency-Key` -> returns `200` with existing meeting (no duplicate).
6. Toggle action item completion -> reload browser & restart backend -> state persists.
7. Free-plan onboarding exit (`"Continue with Free Plan"` and top-right `X`) -> lands on `/dashboard` with zero payment forms.
