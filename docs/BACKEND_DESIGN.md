# Backend Design

## 1. Technology Stack & Concurrency Model

- **Runtime:** Python 3.13 (isolated via `python -m venv backend/.venv`).
- **Web Framework:** FastAPI with **synchronous `def` route handlers**.
- **Validation:** Pydantic v2 (`BaseModel` + `pydantic-settings`).
- **Persistence:** **Synchronous SQLAlchemy 2.0** (`Session`) + Alembic + SQLite.
- **Why Synchronous:** SQLite is an in-process file-backed database with synchronous I/O and a single-writer lock. Running synchronous SQLAlchemy inside synchronous FastAPI `def` routes delegates execution to FastAPI's bounded AnyIO worker threadpool, avoiding event-loop starvation without `aiosqlite` complexity.

## 2. Package Structure (`backend/`)

```text
backend/
├── app/
│   ├── main.py                      # FastAPI app factory, lifespan, middleware, error handlers
│   ├── export_openapi.py            # CLI script to emit backend/openapi.json for FE typegen
│   ├── core/
│   │   ├── config.py                # Pydantic BaseSettings
│   │   ├── logging.py               # Structured JSON logging + request_id contextvar
│   │   ├── database.py              # Engine, one-time WAL init, per-connection pragma hook
│   │   └── exceptions.py            # DomainError hierarchy & JSON error envelope mappers
│   ├── middleware/
│   │   └── request_context.py       # X-Request-ID propagation & request timing logs
│   ├── api/
│   │   ├── deps.py                  # FastAPI Depends() providers (get_db, service factories)
│   │   └── v1/
│   │       ├── router.py            # Aggregates all v1 routers
│   │       └── health.py            # /health (liveness) and /ready (DB + FTS5 readiness)
│   ├── domain/                      # Pure Python invariants & logic (zero framework imports)
│   ├── services/                    # Use-case orchestration & atomic transactions
│   ├── repositories/                # Domain-meaningful SQLAlchemy 2.0 queries
│   ├── models/                      # SQLAlchemy 2.0 ORM declarative models
│   ├── schemas/                     # Pydantic v2 Request/Response DTOs
│   ├── parsers/                     # TXT, VTT, JSON transcript parsers
│   ├── search/                      # FTS5 engine + parameterized LIKE fallback
│   └── storage/                     # MediaStoragePort + LocalFilesystemStorageAdapter (optional)
├── alembic/
│   ├── env.py
│   └── versions/
└── tests/
    ├── unit/
    ├── integration/
    └── api/
```

## 3. Layer Responsibilities & Rules

| Layer | Owns | Prohibited |
| :--- | :--- | :--- |
| **API Routers (`api/v1/`)** | HTTP parsing, status codes, calling one service method, returning Pydantic DTOs. | Direct SQLAlchemy queries, business invariants, raw exception leaks. |
| **Application Services (`services/`)** | Use-case orchestration, transaction boundaries (`with db.begin():`), optimistic lock checks, idempotency checks. | FastAPI `Request`/`Response` objects. |
| **Domain (`domain/`)** | Pure invariants, normalized transcript segment rules, overlapping interval lookup, extractive summary heuristics. | FastAPI, SQLAlchemy, disk/network I/O. |
| **Repositories (`repositories/`)** | Meaningful domain queries (filtering, pagination, eager loading, FTS5/LIKE queries). | Generic pass-through CRUD wrappers, business rules. |
| **Models (`models/`)** | SQLAlchemy 2.0 table definitions, constraints, relationships. | Being returned directly as FastAPI response schemas. |

## 4. SQLite Connection & Initialization Management

1. **Controlled One-Time Initialization (`init_sqlite_database()` in lifespan):**
   - Ensures parent directory exists.
   - Executes `PRAGMA journal_mode = WAL;` **once** for file-backed SQLite databases (skipped for `:memory:`).
2. **Per-Connection Pragmas (SQLAlchemy `connect` event listener):**
   - `PRAGMA foreign_keys = ON;`
   - `PRAGMA busy_timeout = 5000;`
   - `PRAGMA synchronous = NORMAL;`

## 5. Observability & Error Handling

- **Request Context Middleware:** Reads incoming `X-Request-ID` or generates `req_<12-hex>`, binds it to a `contextvars.ContextVar`, logs structured JSON completion metrics (`method`, `path`, `status_code`, `duration_ms`, `request_id`), and attaches `X-Request-ID` to every response.
- **Global Exception Handlers:** Map `AppError` subclasses (`NotFoundError -> 404`, `ConflictError -> 409`, `ValidationDomainError -> 422`, `PayloadTooLargeError -> 413`, `UnsupportedFormatError -> 415`), FastAPI `RequestValidationError -> 422`, and unhandled `Exception -> 500` into one consistent JSON error envelope without exposing raw SQLite/SQLAlchemy tracebacks.
