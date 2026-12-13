# Source Code Originality & Attribution Review

## 1. Implementation Provenance

- **Original Application Code:** All backend modules (`backend/app/*`), Alembic migrations (`0001`–`0007`), Pytest suites (`backend/tests/*`), frontend pages (`frontend/src/app/*`), UI components (`frontend/src/components/*`), TanStack Query hooks (`frontend/src/hooks/*`), i18n dictionaries (`frontend/src/i18n/*`), and architecture documentation (`docs/*`) were authored independently inside this repository as a clean-room full-stack reconstruction.
- **Git History Evidence:** Incremental, atomic commits trace the entire engineering lifecycle from Phase 1 foundation through database migrations, API implementation, UI reconstruction, security hardening, public support widget, and multilingual support (`git log --oneline`).
- **No External Repository Clones:** No third-party Fireflies clone repositories or unlicensed template codebases were copied into the project.

## 2. Open-Source Dependencies

All third-party libraries are declared explicitly in `frontend/package.json` and `backend/requirements.txt` and used under their permissive open-source licenses (MIT / BSD / Apache-2.0):
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, TanStack Query v5, Framer Motion, Lucide React, `next-intl`, `openapi-typescript`.
- **Backend:** FastAPI, Starlette, Pydantic v2, SQLAlchemy 2.0, Alembic, Uvicorn, OpenAI Python SDK, Pytest, HTTPX.

## 3. Visual Assets & Reference Hygiene

- **Local Reference Screenshots Excluded from Git:** The `REFERENCE IMAGES/` folder is excluded from Git tracking (`git ls-files` confirms zero reference screenshots are committed or published to GitHub).
- **Custom Vector Graphics:** Provider brand marks (`BrandIcons.tsx`), Fred mascot artwork (`FredMascot.tsx`), and the glass-shatter SVG geometry (`GlassShatterOverlay.tsx`) are independently authored vector components.
- **Role Illustrations & Brand Mark:** `frontend/public/images/roles/*.jpg` and `frontend/public/brand/brand-mark.webp` are local project assets used exclusively for this demonstration reconstruction.

## 4. Honesty & Limitations

- This review is based on repository inspection and Git provenance; no external automated third-party plagiarism-detection service was invoked.
- Fireflies.ai trademarks and brand identity belong to Fireflies.ai Corp.; this project is strictly an educational SDE technical assignment reconstruction and includes explicit local-demonstration notices across marketing, auth, and workspace screens.
