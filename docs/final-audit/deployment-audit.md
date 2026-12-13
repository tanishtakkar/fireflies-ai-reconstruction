# Public Cloud Deployment Audit

## Status: BLOCKED (Awaiting User Cloud Credentials / Authorization)

No cloud deployment CLI (`vercel`, `render`, `flyctl`) is installed or authenticated in this local workstation environment. In accordance with strict engineering honesty, no hosted URL has been invented and cloud deployment is explicitly marked **BLOCKED**.

## Prepared Deployment Artifacts in Repository

- `render.yaml` — Single-instance Render web service for FastAPI with persistent disk mount for SQLite (`/var/data/fireflies.db`), Alembic startup migration, and idempotent seed command.
- `backend/Dockerfile` — Production container definition for Python 3.13 + FastAPI + Uvicorn.
- `frontend/vercel.json` — Vercel configuration for the `frontend/` root directory.

## Exact User Steps to Unblock & Deploy

### 1. Deploy Backend on Render (Single Instance + Persistent Disk)
1. Sign in to https://dashboard.render.com and click **New → Blueprint** (or **Web Service**) connected to `https://github.com/tanishtakkar/fireflies-ai-reconstruction` (`master`).
2. Attach a **Persistent Disk** mounted at `/var/data` (required so SQLite survives deploys and restarts; keep instance count = `1`).
3. Set backend-only environment variables (never expose in frontend):
   - `DATABASE_URL=sqlite:////var/data/fireflies.db`
   - `CORS_ORIGINS=https://<your-vercel-domain>`
   - `COOKIE_SECURE=true`
   - `AI_PROVIDER=groq`
   - `GROQ_API_KEY=<your-groq-key>` (optional for AskFred & Public Support Widget)
4. Start command:
   ```bash
   alembic upgrade head && python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

### 2. Deploy Frontend on Vercel
1. Sign in to https://vercel.com and import `https://github.com/tanishtakkar/fireflies-ai-reconstruction`.
2. Set **Root Directory** to `frontend`.
3. Set environment variables:
   - `BACKEND_INTERNAL_URL=https://<your-render-service>.onrender.com`
   - `NEXT_PUBLIC_API_BASE_URL=` (leave empty to route through Next.js same-origin `/api/v1/:path*` rewrite, or set to your Render URL if direct CORS is preferred)
4. Deploy and update Render `CORS_ORIGINS` with the live Vercel URL.

### 3. Required Post-Deployment Smoke Checks (Once Live)
1. `GET https://<backend>/api/v1/health` and `/api/v1/ready` return `200 OK`.
2. `GET https://<backend>/docs` renders OpenAPI Swagger UI.
3. Open `https://<frontend>/`, sign in via local demo auth, open `/meetings`, open a seeded meeting detail page, import a `.vtt` meeting, restart the Render service, and confirm the imported meeting persists across restart.
4. Update `README.md` with the verified live Frontend URL and Swagger/OpenAPI URL.
