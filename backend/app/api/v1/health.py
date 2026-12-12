from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.database import inspect_database_readiness
from app.core.exceptions import build_error_envelope
from app.core.logging import request_id_ctx
from app.schemas.health import ErrorEnvelope, HealthResponse, ReadinessResponse, SqlitePragmas

router = APIRouter(tags=["System"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Liveness health check",
)
def get_health(request: Request) -> HealthResponse:
    settings = request.app.state.settings
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp_utc=datetime.now(timezone.utc),
    )


@router.get(
    "/ready",
    response_model=ReadinessResponse,
    responses={503: {"model": ErrorEnvelope}},
    summary="Database and SQLite FTS5 readiness check",
)
def get_readiness(db: Session = Depends(get_db)) -> ReadinessResponse | JSONResponse:
    try:
        info = inspect_database_readiness(db)
        return ReadinessResponse(
            status="ready",
            database_ok=info["database_ok"],
            sqlite_version=info["sqlite_version"],
            fts5_available=info["fts5_available"],
            pragmas=SqlitePragmas(**info["pragmas"]),
        )
    except Exception:
        return JSONResponse(
            status_code=503,
            content=build_error_envelope(
                code="SERVICE_UNAVAILABLE",
                message="Database readiness check failed.",
            ),
            headers={"X-Request-ID": request_id_ctx.get()},
        )
