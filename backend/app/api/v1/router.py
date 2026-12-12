from fastapi import APIRouter

from app.api.v1 import (
    chat,
    compare3,
    dashboard_ext,
    exports,
    health,
    imports,
    meetings,
    search,
    settings,
    summaries,
    tasks,
    transcripts,
)

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(health.router)
api_v1_router.include_router(meetings.router)
api_v1_router.include_router(transcripts.router)
api_v1_router.include_router(summaries.router)
api_v1_router.include_router(tasks.router)
api_v1_router.include_router(search.router)
api_v1_router.include_router(imports.router)
api_v1_router.include_router(exports.router)
api_v1_router.include_router(settings.router)
api_v1_router.include_router(dashboard_ext.router)
api_v1_router.include_router(chat.router)
api_v1_router.include_router(compare3.router)
