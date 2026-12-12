from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, Header, Request, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.exceptions import ValidationDomainError
from app.schemas.health import ErrorEnvelope
from app.schemas.workspace import ImportTranscriptOut
from app.services.import_service import ImportService

router = APIRouter(prefix="/import", tags=["Imports"])


@router.post(
    "/transcript",
    response_model=ImportTranscriptOut,
    status_code=status.HTTP_201_CREATED,
    responses={
        200: {"model": ImportTranscriptOut, "description": "Idempotent replay of existing import"},
        409: {"model": ErrorEnvelope},
        413: {"model": ErrorEnvelope},
        415: {"model": ErrorEnvelope},
        422: {"model": ErrorEnvelope},
    },
    summary="Import a TXT, VTT, or JSON transcript atomically with idempotency support",
)
def import_transcript(
    request: Request,
    response: Response,
    file: UploadFile | None = File(default=None),
    raw_content: str | None = Form(default=None),
    format: str | None = Form(default=None),
    title: str | None = Form(default=None),
    platform: str = Form(default="upload"),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    db: Session = Depends(get_db),
) -> ImportTranscriptOut:
    if file is not None:
        raw_bytes = file.file.read()
        filename = file.filename
    elif raw_content is not None:
        raw_bytes = raw_content.encode("utf-8")
        filename = None
    else:
        raise ValidationDomainError(
            "Either 'file' upload or 'raw_content' form field is required.",
            details=[{"field": "file", "issue": "Provide a file or raw_content"}],
        )

    result = ImportService(db, request.app.state.settings).import_transcript(
        raw_bytes=raw_bytes,
        source_format=format,
        title=title,
        platform=platform,
        original_filename=filename,
        idempotency_key=idempotency_key,
    )
    if result.idempotent_replay:
        response.status_code = status.HTTP_200_OK
    return result
