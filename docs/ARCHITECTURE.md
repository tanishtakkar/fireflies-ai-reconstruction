# System Architecture

## 1. Architectural Style

The Fireflies.ai Full-Stack Product Reconstruction uses a **layered modular monolith** architecture with two deployment runtimes (`frontend/` Next.js App Router and `backend/` FastAPI) and **10 bounded domains**.

### Dependency Direction (Strict, Unidirectional)

```text
Presentation (Next.js App Router, React, TanStack Query)
    │  REST JSON / Multipart (/api/v1)
    ▼
API Layer (Thin FastAPI Routers, Pydantic v2 DTOs, Middleware)
    │
    ▼
Application Services (13 Use Cases, Atomic Transaction Boundaries)
    │
    ▼
Domain Layer (Pure Python Invariants, Transcript Engine, Summary Generator — Zero FastAPI/SQLAlchemy imports)
    │
    ▼
Persistence & Infrastructure (Domain Repositories, SQLAlchemy 2.0 ORM, SQLite + FTS5, Parsers, Storage Adapter)
```

## 2. C4 Context Diagram

```mermaid
flowchart LR
    User["Workspace User\n(Desktop / Tablet / Mobile Browser)"]
    App["Fireflies.ai Reconstruction\n(Next.js + FastAPI Modular Monolith)"]
    Disk["Persistent Volume (/data)\nSQLite DB + Optional Media Files"]

    User -->|"HTTPS: Marketing, Onboarding,\nMeetings, Transcripts, Search"| App
    App -->|"SQLite WAL + FTS5 &\nUUID-Keyed Media Files"| Disk
```

## 3. C4 Container Diagram

```mermaid
flowchart TB
    subgraph FE["Frontend Container (Next.js App Router + Strict TypeScript)"]
        Mkt["Marketing, Auth & 5-Step Onboarding"]
        Shell["2026 Dark Workspace Shell & Dashboard"]
        Intel["Meeting Intelligence Workspace\n(Library, 3-Col Detail, usePlaybackSync)"]
        Client["Typed API Client + OpenAPI Types + TanStack Query"]
        Mkt --> Client
        Shell --> Client
        Intel --> Client
    end

    subgraph BE["Backend Container (FastAPI + Sync SQLAlchemy 2.0)"]
        MW["Middleware\n(RequestID, CORS, Structured JSON Logging, Error Envelope)"]
        API["API v1 Routers (Sync def Handlers)"]
        SVC["Application Services (13 Use Cases)"]
        DOM["Pure Domain Layer"]
        REPO["Domain Repositories & Search Engine (FTS5 + LIKE)"]
        INFRA["Parsers (TXT/VTT/JSON) & MediaStoragePort"]

        MW --> API --> SVC
        SVC --> DOM
        SVC --> REPO
        SVC --> INFRA
    end

    subgraph STORAGE["Persistent Volume (/data)"]
        SQLITE["SQLite 3.45+ (WAL + FK ON + FTS5)"]
        MEDIA["Local Media Dir (/data/media)"]
    end

    Client -->|"HTTP/JSON /api/v1/*"| MW
    REPO --> SQLITE
    INFRA --> MEDIA
```

## 4. Bounded Contexts (10 Domains)

1. **Meetings:** Lifecycle, metadata, platform, duration, topics, participants, cascade deletion.
2. **Participants:** Reusable speaker/attendee records across meetings.
3. **Transcripts:** Millisecond-precision ordered segments, speaker labels, overlapping intervals, inline edits.
4. **Summaries:** 1:1 structured meeting summary + ordered sections/chapters.
5. **Action Items:** Task lifecycle (`open`, `in_progress`, `completed`), priority, assignee, timestamp link.
6. **Search:** FTS5 full-text projection with `bm25()` ranking, snippets, and parameterized `LIKE` fallback.
7. **Imports & Exports:** Atomic `TXT`/`VTT`/`JSON` ingestion with `Idempotency-Key` + `MD`/`TXT`/`VTT`/`JSON` export.
8. **Workspace Settings:** Singleton `'default'` workspace preferences, resumable 5-step onboarding, `plan_tier = 'free'`.
9. **Integration Demonstrations:** Explicitly labeled local demo connectors (`Gmail`, `Slack`, `Zoom`, etc.).
10. **Media Storage (Optional Post-Core Extension):** Metadata in `meeting_media`, binary files on disk behind `MediaStoragePort`.

## 5. Deployment Topology

```mermaid
flowchart LR
    Browser["User Browser"]
    Vercel["Vercel (Next.js Frontend)"]
    Backend["Single-Instance Container\n(Render / Fly.io — 1 Replica)"]
    Volume["Mounted Persistent Disk (/data)\n├── fireflies.db (WAL)\n└── media/"]

    Browser -->|"HTTPS"| Vercel
    Browser -->|"HTTPS /api/v1"| Backend
    Backend -->|"Local Disk I/O"| Volume
```

**Scaling Boundary:** SQLite requires a single persistent backend replica (`replicas = 1`). Horizontal scaling is a documented future extension via PostgreSQL (`tsvector`/GIN) and S3-compatible object storage behind `MediaStoragePort`.
