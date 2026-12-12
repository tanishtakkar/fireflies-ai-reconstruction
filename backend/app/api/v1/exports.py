from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.services.export_service import ExportService

router = APIRouter(prefix="/meetings/{meeting_id}/export", tags=["Exports"])


@router.get(
    "",
    responses={
        200: {"description": "Downloaded meeting export"},
        404: {"model": ErrorEnvelope},
        422: {"model": ErrorEnvelope},
    },
    summary="Export persisted meeting data as Markdown, TXT, VTT, or JSON",
)
def export_meeting(
    meeting_id: str,
    format: str = Query(default="md", pattern="^(md|txt|vtt|json)$"),
    db: Session = Depends(get_db),
) -> Response:
    artifact = ExportService(db).export_meeting(meeting_id, format)
    return Response(
        content=artifact.content,
        media_type=artifact.media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{artifact.filename}"',
        },
    )
