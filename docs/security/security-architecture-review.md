# Security Architecture Review — Fireflies-Inspired Full-Stack Application

## 1. Executive Summary
This review evaluates the actual server-side, client-side, persistence, and AI trust boundaries of the Fireflies-inspired full-stack application (`Next.js 15` App Router + `FastAPI` + `SQLAlchemy 2.0` + `SQLite WAL/FTS5` + `Groq / OpenAI` Responses API).

## 2. Baseline Findings (Pre-Hardening Gaps)

| # | Area | Finding | Severity | Remediation Implemented |
|---|---|---|---|---|
| 1 | Backend API Auth | All private `/api/v1/*` routers (`meetings`, `tasks`, `chat`, `settings`, `channels`, `imports`, `exports`, `dashboard_ext`, `compare3`) accepted unauthenticated requests directly | **Critical** | Centralized `require_authenticated` FastAPI dependency applied at router level + server-side opaque session store (`auth_sessions`) |
| 2 | Next.js Route Protection | Direct URL access to `/dashboard`, `/meetings`, `/settings`, `/admin` rendered without server-side session verification | **High** | Centralized `frontend/src/middleware.ts` verifying `ff_session` against `GET /api/v1/auth/session` before allowing protected routes; fails closed for `/admin/**` |
| 3 | Session Management | Demo auth relied exclusively on client-side `localStorage` state | **High** | Server-controlled opaque random session tokens (SHA-256 hashed in SQLite `auth_sessions`), `HttpOnly` cookie, TTL + idle timeout, session rotation & logout revocation |
| 4 | Auth Mode Governance | No explicit separation between `demo` and `production` auth modes | **High** | Explicit `AUTH_MODE=demo|production` setting; `production` mode disables demo login (`403`) and fails closed without configured production auth |
| 5 | CSRF Protection | Cookie-authenticated mutations lacked CSRF token validation | **High** | Double-submit + server-bound `X-CSRF-Token` validation against `auth_sessions.csrf_token` on all state-changing cookie requests (`POST/PUT/PATCH/DELETE`) |
| 6 | RBAC & Privilege Escalation | No server-side role model; admin routes/checks absent | **High** | Server-side `viewer`/`member`/`admin` RBAC (`require_role`), demo login locked to `member` (ignores client-supplied `role`/`isAdmin`), `/api/v1/admin/*` strictly enforces `admin` (`403` for normal users) |
| 7 | Object-Level Authorization (IDOR) | Single-workspace lookups did not verify principal workspace scope | **High** | Explicit `workspace_id` principal scope enforcement (`require_workspace_access`) across meetings, tasks, chat conversations, settings, and AI tools; cross-workspace UUID access returns `403`/`404` |
| 8 | AI Prompt Injection & Double Confirm | System prompt lacked untrusted-data boundary rules; repeated write confirmation needed single-use enforcement | **Medium** | Explicit untrusted-transcript instruction isolation in `prompt_builder.py`, principal propagation into `tool_executor`, and atomic single-use proposal confirmation (`409` on replay) |
| 9 | SSRF & Abuse Controls | Connector URLs lacked private-IP/metadata scheme validation; public endpoints needed rate limiting | **Medium** | `validate_safe_external_url` blocking private/loopback/metadata IPs & non-HTTP(S) schemes; per-IP rate limiting (`429` + `Retry-After`) on auth, demo-requests, imports, and AI chat |
| 10 | Security Headers & CORS | Missing CSP/HSTS/X-Content-Type-Options/Permissions-Policy; `allow_headers=["*"]` | **Medium** | Production security headers on both FastAPI and Next.js (`frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); explicit CORS origin allowlist + `allow_credentials=True` + explicit header allowlist |

## 3. Trust Boundaries
1. **Browser ↔ Next.js Middleware/Server:** Untrusted client; `middleware.ts` validates `ff_session` against the backend session endpoint before serving protected pages.
2. **Browser ↔ FastAPI API (`/api/v1/*`):** Every private route enforces `require_authenticated` + `verify_csrf` + `require_workspace_access`.
3. **FastAPI ↔ SQLite (`backend/data/fireflies.db`):** Parameterized SQLAlchemy ORM queries only; WAL + `foreign_keys=ON`.
4. **FastAPI ↔ LLM Provider (Groq / OpenAI):** Backend-only credentials in `backend/.env` (never exposed to browser); untrusted transcripts delimited as data, never instructions; strict 12-tool server allowlist + explicit human confirmation for writes.

## 4. Honest Demo-Mode Scope
In `AUTH_MODE=demo`, visitors explicitly trigger Demo Sign-In (`POST /api/v1/auth/demo-login`), which issues a server-controlled `HttpOnly` session cookie scoped to `workspace_id="demo-workspace"` with role `member` (never `admin`). Demo mode shares the synthetic demonstration workspace across demo sessions and does not claim multi-tenant production user privacy or real external OAuth.
