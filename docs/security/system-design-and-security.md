# System Design & Security Architecture

## 1. Layered Modular-Monolith Topology

```mermaid
flowchart LR
    Browser["Browser Client (Next.js App)"]
    MW["Next.js Middleware (middleware.ts)"]
    API["FastAPI API Layer (/api/v1/*)"]
    Sec["Security Layer (Sessions, RBAC, CSRF, Rate Limit, Audit)"]
    Svc["Application Services (Meetings, Tasks, AskFred AI, Imports)"]
    DB["SQLite (WAL, FK=ON, FTS5, Alembic 0001-0007)"]
    LLM["Groq / OpenAI Responses API (Backend-Only Key)"]

    Browser --> MW
    MW -- "Verify ff_session" --> API
    Browser -- "HttpOnly ff_session + X-CSRF-Token" --> API
    API --> Sec
    Sec --> Svc
    Svc --> DB
    Svc -- "Allow-listed tools + delimited data" --> LLM
```

## 2. Route Classification Matrix

| Class | Frontend Routes | Backend Endpoints | Enforcement |
|---|---|---|---|
| **Public** | `/`, `/product/**`, `/solutions/**`, `/auth/login`, `/auth/signup` | `GET /api/v1/health`, `GET /api/v1/ready`, `POST /api/v1/demo-requests`, `POST /api/v1/auth/demo-login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/session` | Rate-limited where state-changing |
| **Authenticated (`member` / `viewer`)** | `/dashboard`, `/meetings/**`, `/tasks`, `/daily-brief`, `/meeting-prep`, `/scheduler`, `/email-assistant`, `/slack-assistant`, `/ai-skills`, `/voice-agents`, `/integrations/**`, `/settings`, `/analytics`, `/plan`, `/onboarding` | All `/api/v1/meetings*`, `/tasks*`, `/search*`, `/imports*`, `/exports*`, `/settings*`, `/chat*`, `/channels*`, `/daily-brief*`, `/meeting-prep*`, `/scheduler*`, `/email-assistant*`, `/slack-assistant*`, `/ai-skills*`, `/voice-agents*`, `/notifications*`, `/team*`, `/analytics*` | `middleware.ts` + `require_authenticated` + `verify_csrf` + `require_workspace_access` |
| **Admin (`admin` only)** | `/admin/**` | `/api/v1/admin/audit-logs`, `/api/v1/admin/sessions` | `require_role("admin")` → `403 Forbidden` for `member`/`viewer`, `401` if unauthenticated |

## 3. Session Lifecycle & CSRF
- **Storage:** `auth_sessions` table stores `token_hash = SHA-256(raw_token)` (never plaintext tokens).
- **Cookies:** `ff_session` (`HttpOnly`, `SameSite=Lax`, `Secure` when `COOKIE_SECURE=true`, `Path=/`) and `ff_csrf` (`HttpOnly=False`, `SameSite=Lax`, `Path=/`).
- **Validation:** Every protected request hashes `ff_session`, verifies non-revoked, non-expired (`SESSION_TTL_SECONDS`, default 24h), and within idle timeout (`SESSION_IDLE_TIMEOUT_SECONDS`, default 4h), updating `last_seen_at`.
- **CSRF:** Every cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` requires `X-CSRF-Token` matching `auth_sessions.csrf_token` via constant-time `hmac.compare_digest`.
- **Revocation:** `POST /api/v1/auth/logout` stamps `revoked_at` in SQLite and expires cookies immediately.

## 4. Role & Permission Matrix

| Role | Read Own Workspace | Write Workspace Resources | AskFred AI & Confirmed Writes | Admin Audit / Session Mgmt |
|---|---|---|---|---|
| `viewer` | Yes | No (`403`) | Read-only tools | No (`403`) |
| `member` (Demo default) | Yes | Yes | Yes (with explicit confirmation) | No (`403`) |
| `admin` (Explicitly provisioned only) | Yes | Yes | Yes | Yes |

## 5. SQLite Single-Instance Deployment Boundary
- **Storage:** Single local SQLite file (`backend/data/fireflies.db`) initialized in WAL mode with `PRAGMA foreign_keys=ON` and `busy_timeout=5000`.
- **Constraint:** Requires a persistent single-instance volume; **not** horizontally scalable across multiple stateless replicas sharing a local disk.
- **Backup & Restore:** Use SQLite Online Backup API (`sqlite3 .backup`) or checkpointed snapshot; run `alembic upgrade head` prior to app boot.
- **Known Limitations:** `AUTH_MODE=demo` shares a single synthetic `demo-workspace` across demo visitors; production multi-tenant deployment requires configuring an external IdP (OIDC/OAuth) and migrating to PostgreSQL if multi-instance scaling is needed.
