# Security Test Matrix — Automated Negative & Regression Tests

Implemented in `backend/tests/test_security_hardening.py` and verified via live browser + HTTP checks.

| # | Category | Test Case | Expected Result |
|---|---|---|---|
| 1 | Auth | Unauthenticated `GET /dashboard` | Redirects to `/auth/login?next=%2Fdashboard`; no workspace data rendered |
| 2 | Auth | Unauthenticated `GET /meetings`, `/settings`, `/tasks` | Redirects to `/auth/login` |
| 3 | Auth | Unauthenticated `GET /api/v1/meetings` | HTTP `401 Unauthorized` |
| 4 | Auth | Forged or expired `ff_session` cookie | HTTP `401 Unauthorized` |
| 5 | Auth | `POST /api/v1/auth/logout` then reuse cookie | HTTP `401 Unauthorized` (session revoked server-side) |
| 6 | Auth | Reload with revoked/invalid session | Remains unauthenticated (`401` / redirect to login) |
| 7 | Auth | Demo session principal role check | `role == "member"`, never `"admin"` |
| 8 | Admin | Normal user `GET /admin` | Redirected / blocked (never renders admin UI) |
| 9 | Admin | Normal user `GET /api/v1/admin/audit-logs` | HTTP `403 Forbidden` |
| 10 | Admin | `POST /api/v1/auth/demo-login` in `AUTH_MODE=production` | HTTP `403 Forbidden` (fail-closed) |
| 11 | Admin | Client-side `isAdmin=true` or forged header | Ignored; server enforces DB session role (`403`) |
| 12 | Admin | Request body containing `role="admin"` on demo-login | Ignored; session always created as `member` |
| 13 | IDOR | Cross-workspace `GET /api/v1/meetings/{id}` | HTTP `403 Forbidden` |
| 14 | IDOR | Cross-workspace `PATCH /api/v1/meetings/{id}` | HTTP `403 Forbidden` |
| 15 | IDOR | Cross-workspace `GET /api/v1/chat/conversations/{id}` | HTTP `403 Forbidden` |
| 16 | IDOR | Cross-workspace `PATCH /api/v1/tasks/{id}` | HTTP `403 Forbidden` |
| 17 | IDOR | Cross-workspace `PATCH /api/v1/settings` | Isolated / `403 Forbidden` for unauthorized workspace |
| 18 | IDOR | Replacing UUID in URL path across workspaces | Never returns unauthorized record (`403`) |
| 19 | API/Abuse | Invalid payload types / length bounds | HTTP `422 Unprocessable Entity` with clean error envelope |
| 20 | API/Abuse | Oversized transcript upload (> 5 MB) | HTTP `413` / `422` rejected cleanly |
| 21 | API/Abuse | Malformed/non-UTF-8 or disallowed extension upload | Rejected (`400`/`422`) without stack trace |
| 22 | API/Abuse | Exceeding per-IP rate limit on `/api/v1/demo-requests` or `/api/v1/auth/demo-login` | HTTP `429 Too Many Requests` + `Retry-After` |
| 23 | API/Abuse | Disallowed `Origin: https://evil.example` | No `Access-Control-Allow-Origin` echoed |
| 24 | API/Abuse | Cookie-authenticated `POST` without valid `X-CSRF-Token` | HTTP `403 Forbidden` (`CSRF_FAILED`) |
| 25 | API/Abuse | Security headers on API & Next.js responses | `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY` |
| 26 | AI Security | Untrusted transcript containing prompt-injection text | Framed as untrusted data; cannot override system policy |
| 27 | AI Security | Model attempts non-allowlisted tool (`exec_sql`, `read_env`) | Rejected by server tool registry allowlist |
| 28 | AI Security | AI tool call from unauthorized workspace principal | Blocked by principal workspace scope |
| 29 | AI Security | `create_task` tool invocation prior to user confirmation | Stages proposal only; zero DB rows inserted |
| 30 | AI Security | `POST /api/v1/chat/actions/confirm` permission recheck | `viewer` or unauthorized principal rejected (`403`) |
| 31 | AI Security | Repeated `POST /api/v1/chat/actions/confirm` for same `proposal_id` | HTTP `409 Conflict`; task created only once |
