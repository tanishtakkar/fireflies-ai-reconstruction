# Security & Public Demo Safety

## 1. Public Demo Safety Boundary

- **Shared Demonstration Workspace:** This application operates as a single shared demonstration workspace populated with synthetic seed meetings.
- **No Fake Security Claims:** Demo OAuth buttons (`Continue with Google`, `Microsoft`, `Apple`), SSO dialogs, and integration connectors (`Gmail`, `Slack`, `Zoom`, etc.) are explicitly labeled as **local demonstrations**. They do not perform live third-party OAuth or store external credentials.
- **Sensitive Data Notice:** Import and upload UIs display an explicit notice advising users **not to upload real confidential or sensitive meeting recordings or transcripts**.

## 2. Input & Upload Controls

- **Schema Validation:** All inputs are strictly validated via Pydantic v2 DTOs and domain invariants.
- **File Size Limits:** Transcript imports capped at `5 MB` (`MAX_TRANSCRIPT_UPLOAD_BYTES`); optional media uploads capped at `50 MB` (`MAX_MEDIA_UPLOAD_BYTES`). Oversized requests return `413 Payload Too Large`.
- **Encoding & Format Validation:** Transcript uploads require valid UTF-8; optional media uploads verify MIME allowlist and magic bytes.
- **Path Traversal Prevention:** Media files are persisted strictly under generated UUID storage keys (`{uuid}{safe_ext}`). Original filenames are stored only as metadata and never used in filesystem path construction.
- **Staged Writes & Compensating Cleanup (Optional Media):** Uploads stream into `.staging/{uuid}.tmp`, compute SHA-256, and atomically `os.replace()` into `media/`; failed DB commits unlink the file, and `reconcile_orphan_media()` cleans crash leftovers.

## 3. Database, Web & Logging Controls

- **SQL Injection Prevention:** All queries (including FTS5 and `LIKE` fallback) use SQLAlchemy parameterized bindings—zero raw string interpolation.
- **XSS Prevention:** Zero `dangerouslySetInnerHTML` in React; search match highlights are rendered as safe React text/span nodes.
- **CORS Allowlisting:** Configured strictly via `CORS_ORIGINS` environment variable (no wildcard `*` with credentials).
- **Environment Secrets:** Configuration loaded via `.env` / environment variables; `.env` files are git-ignored; zero secrets in `NEXT_PUBLIC_*` variables.
- **Safe Structured Logging:** Logs include `request_id`, `method`, `path`, `status_code`, and `duration_ms`—never raw file bodies, tokens, or stack traces in HTTP responses.
