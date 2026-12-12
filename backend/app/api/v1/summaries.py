from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.summary import SummaryOut, SummaryUpdateRequest
from app.services.summary_service import SummaryService

router = APIRouter(prefix="/meetings/{meeting_id}/summary", tags=["Summaries"])


@router.get(
    "",
    response_model=SummaryOut,
    responses={404: {"model": ErrorEnvelope}},
    summary="Get meeting summary and ordered sections",
)
def get_summary(
    meeting_id: str,
    db: Session = Depends(get_db),
) -> SummaryOut:
    return SummaryService(db).get_summary(meeting_id)


@router.patch(
    "",
    response_model=SummaryOut,
    responses={404: {"model": ErrorEnvelope}, 409: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Update meeting summary and sections with optimistic concurrency",
)
def update_summary(
    meeting_id: str,
    payload: SummaryUpdateRequest,
    db: Session = Depends(get_db),
) -> SummaryOut:
    return SummaryService(db).update_summary(meeting_id, payload)


@router.post(
    "/generate",
    response_model=SummaryOut,
    responses={404: {"model": ErrorEnvelope}},
    summary="Generate deterministic local extractive draft summary from transcript",
)
def generate_summary(
    meeting_id: str,
    db: Session = Depends(get_db),
) -> SummaryOut:
    return SummaryService(db).generate_draft_summary(meeting_id)
