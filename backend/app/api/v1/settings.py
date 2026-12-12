from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.workspace import WorkspaceSettingsOut, WorkspaceSettingsUpdateRequest
from app.services.settings_service import SettingsService

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get(
    "",
    response_model=WorkspaceSettingsOut,
    summary="Get workspace settings and onboarding preferences",
)
def get_settings(db: Session = Depends(get_db)) -> WorkspaceSettingsOut:
    return SettingsService(db).get_settings()


@router.patch(
    "",
    response_model=WorkspaceSettingsOut,
    responses={409: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Update workspace settings with optimistic concurrency",
)
def update_settings(
    payload: WorkspaceSettingsUpdateRequest,
    db: Session = Depends(get_db),
) -> WorkspaceSettingsOut:
    return SettingsService(db).update_settings(payload)
