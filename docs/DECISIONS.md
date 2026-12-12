# Architecture Decision Records (ADRs)

## ADR-01: Modular Monolith Over Microservices
- **Context:** Full-stack meeting intelligence platform with Next.js frontend and FastAPI + SQLite backend.
- **Options Considered:** (1) Microservices per domain; (2) Next.js API routes; (3) Modular monolithic FastAPI backend + Next.js frontend.
- **Decision:** Modular monolithic FastAPI backend with 10 bounded domains + Next.js App Router frontend.
- **Reasoning:** Respects the non-negotiable stack, enforces clean boundaries without distributed-system overhead, and enables atomic SQLite transactions across domains.
- **Trade-offs:** Single backend deployment unit.
- **Future Migration:** Clean domain/service boundaries allow extracting heavy pipelines (e.g., async ASR) later without rewriting core CRUD.

## ADR-02: Synchronous SQLAlchemy 2.0 + Synchronous FastAPI Handlers + Controlled WAL Init
- **Context:** SQLite is an in-process file-backed database with synchronous disk I/O and a single-writer lock.
- **Options Considered:** (1) `aiosqlite` + async SQLAlchemy; (2) Sync SQLAlchemy inside `async def` (anti-pattern); (3) Sync SQLAlchemy inside sync `def` FastAPI handlers.
- **Decision:** Sync SQLAlchemy 2.0 + sync FastAPI `def` handlers. Execute `PRAGMA journal_mode = WAL` **once** during controlled DB initialization (lifespan), and apply `foreign_keys = ON`, `busy_timeout = 5000`, and `synchronous = NORMAL` on every connection checkout.
- **Reasoning:** Prevents blocking the asyncio event loop (FastAPI runs sync `def` in its worker threadpool) and avoids repeating WAL mode switches on every connection.
- **Trade-offs:** Single-process write throughput bounded by SQLite's writer lock.
- **Future Migration:** Moving to PostgreSQL later requires swapping `DATABASE_URL` and optionally adopting `asyncpg` incrementally.

## ADR-03: OpenAPI-Generated Frontend TypeScript Contracts
- **Context:** Duplicating TypeScript interfaces manually alongside Pydantic v2 schemas causes silent drift.
- **Options Considered:** (1) Manual TypeScript types; (2) Code-first OpenAPI export -> `openapi-typescript` generation + drift check.
- **Decision:** Export `backend/openapi.json` from FastAPI, generate `frontend/src/lib/api-types.generated.ts` via `openapi-typescript`, and validate via `npm run check:contracts`.
- **Reasoning:** Single source of truth for API contracts with automated drift detection.
- **Trade-offs:** Requires running contract sync when backend schemas change.
- **Future Migration:** Works identically as endpoints grow or move to CI pipelines.

## ADR-04: Integer Milliseconds, Overlapping Intervals & Honest Plain-Text Analytics
- **Context:** Transcripts come from VTT/JSON (timestamped, potentially overlapping speakers) or plain TXT (no timestamps).
- **Options Considered:** (1) Float seconds + fabricated timestamps for TXT; (2) Integer ms + deterministic overlap resolution + explicit unavailable analytics for timestamp-less TXT.
- **Decision:** Store `start_ms` / `end_ms` as integers (`>= 0`, `end_ms >= start_ms`), support overlapping intervals (tie-break: latest `start_ms`, then lowest `sequence_index`), compute WPM & Talk-Time % only from valid timestamped segments (`has_source_timestamps = True` and `end_ms > start_ms`), and display `"Unavailable (no source timestamps)"` otherwise. Label sentiment pills as `Heuristic (Local)`.
- **Reasoning:** Zero floating-point drift, deterministic playback sync, and zero fabricated metrics.
- **Trade-offs:** Plain-text uploads without timestamps have no timeline seek.
- **Future Migration:** Real ASR alignment can populate `start_ms`/`end_ms` and flip `has_source_timestamps = True`.

## ADR-05: SQLite FTS5 Virtual Tables + Parameterized LIKE Fallback
- **Context:** Global search across meetings, transcripts, summaries, and tasks must be fast, ranked, and resilient.
- **Options Considered:** (1) External search engine (Meilisearch); (2) `LIKE`-only; (3) SQLite FTS5 maintained via Alembic triggers + `LIKE` fallback.
- **Decision:** Use SQLite FTS5 (`bm25()` + `snippet()`) with automatic fallback to parameterized `LOWER(col) LIKE :pattern`.
- **Reasoning:** Local Python 3.13 SQLite 3.45.3 has `ENABLE_FTS5` compiled in; zero extra infrastructure required.
- **Trade-offs:** Trigger maintenance lives in Alembic migrations.
- **Future Migration:** PostgreSQL migration swaps FTS5 for `tsvector` + GIN indexes behind `SearchService`.

## ADR-06: Optimistic Concurrency (`version`) & Import Idempotency Keys
- **Context:** Concurrent edits and network-retried transcript imports risk lost updates and duplicate meetings.
- **Options Considered:** (1) Last-write-wins; (2) Optimistic `version` checks (`409 Conflict`) + `Idempotency-Key` header on imports.
- **Decision:** Add integer `version` to editable tables and unique `idempotency_key` to `import_records`.
- **Reasoning:** Safe, lightweight concurrency control without holding long SQLite locks.
- **Trade-offs:** Frontend mutations pass `expected_version` and handle `409` refresh prompts.
- **Future Migration:** Portable to PostgreSQL without changes.

## ADR-07: Free-Plan Guarantee & Optional Media Storage Scope Control
- **Context:** Reference screenshot `download (6).png` shows a Stripe credit-card form; directive strictly forbids payment/card gates. Real audio upload is optional relative to mandatory transcript workflows.
- **Options Considered:** (1) Implement card form; (2) Keep `download (5).png` visual layout with top-right `X` + `"Continue with Free Plan"`, exclude `download (6).png`, and keep `meeting_media` in schema while gating real media upload as an optional post-core extension.
- **Decision:** Enforce 100% Free-Plan access and prioritize mandatory transcript/playback/search workflows before optional binary media upload (with staged writes + orphan reconciliation if implemented).
- **Reasoning:** Guarantees core SDE assignment completion and strict compliance with product rules.
- **Trade-offs:** Binary audio upload deferred until after Phase 5 core verification.
- **Future Migration:** `MediaStoragePort` allows swapping local disk for S3 seamlessly.
