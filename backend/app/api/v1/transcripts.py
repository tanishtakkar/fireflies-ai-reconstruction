from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.transcript import TranscriptBatchPatchRequest, TranscriptResponseOut
from app.services.transcript_service import TranscriptService

router = APIRouter(prefix="/meetings/{meeting_id}/transcript", tags=["Transcripts"])


@router.get(
    "",
    response_model=TranscriptResponseOut,
    responses={404: {"model": ErrorEnvelope}},
    summary="Get ordered transcript segments for a meeting",
)
def get_transcript(
    meeting_id: str,
    q: str | None = Query(default=None),
    speaker: str | None = Query(default=None),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=500, ge=1, le=2000),
    db: Session = Depends(get_db),
) -> TranscriptResponseOut:
    return TranscriptService(db).get_transcript(
        meeting_id, q=q, speaker=speaker, offset=offset, limit=limit
    )


@router.patch(
    "",
    response_model=TranscriptResponseOut,
    responses={404: {"model": ErrorEnvelope}, 409: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Batch update transcript segments with optimistic concurrency",
)
def patch_transcript(
    meeting_id: str,
    payload: TranscriptBatchPatchRequest,
    db: Session = Depends(get_db),
) -> TranscriptResponseOut:
    return TranscriptService(db).batch_update_segments(meeting_id, payload)
