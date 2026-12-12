from fastapi import APIRouter, Depends

from app.api.v1 import (
    auth,
    chat,
    compare3,
    dashboard_ext,
    exports,
    health,
    imports,
    meetings,
    public_support,
    search,
    settings,
    summaries,
    tasks,
    transcripts,
)
from app.core.security import require_authenticated

api_v1_router = APIRouter(prefix="/api/v1")

# Public routes (health, auth session endpoints, rate-limited demo/waitlist requests)
api_v1_router.include_router(health.router)
api_v1_router.include_router(auth.router)
api_v1_router.include_router(compare3.public_router)
api_v1_router.include_router(public_support.router)

# Protected workspace routes — centralized server-side auth, CSRF, RBAC, and workspace scope
protected_deps = [Depends(require_authenticated)]
api_v1_router.include_router(meetings.router, dependencies=protected_deps)
api_v1_router.include_router(transcripts.router, dependencies=protected_deps)
api_v1_router.include_router(summaries.router, dependencies=protected_deps)
api_v1_router.include_router(tasks.router, dependencies=protected_deps)
api_v1_router.include_router(search.router, dependencies=protected_deps)
api_v1_router.include_router(imports.router, dependencies=protected_deps)
api_v1_router.include_router(exports.router, dependencies=protected_deps)
api_v1_router.include_router(settings.router, dependencies=protected_deps)
api_v1_router.include_router(dashboard_ext.router, dependencies=protected_deps)
api_v1_router.include_router(chat.router, dependencies=protected_deps)
api_v1_router.include_router(compare3.router, dependencies=protected_deps)
