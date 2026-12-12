from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.meeting import (
    MeetingCreateRequest,
    MeetingDetailOut,
    MeetingUpdateRequest,
    PaginatedMeetingsOut,
)
from app.services.meeting_service import MeetingService

router = APIRouter(prefix="/meetings", tags=["Meetings"])


@router.get("", response_model=PaginatedMeetingsOut, summary="List meetings with filtering, sorting, and pagination")
def list_meetings(
    q: str | None = Query(default=None, description="Filter by meeting title or description"),
    status_filter: str | None = Query(default=None, alias="status"),
    platform: str | None = Query(default=None),
    topic: str | None = Query(default=None),
    participant_id: str | None = Query(default=None),
    date_from: date | None = Query(default=None, description="Inclusive start date (YYYY-MM-DD)"),
    date_to: date | None = Query(default=None, description="Inclusive end date (YYYY-MM-DD)"),
    sort: str = Query(
        default="started_at_desc",
        pattern="^(started_at_desc|started_at_asc|title_asc|title_desc|duration_desc)$",
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> PaginatedMeetingsOut:
    return MeetingService(db).list_meetings(
        q=q,
        status=status_filter,
        platform=platform,
        topic=topic,
        participant_id=participant_id,
        date_from=date_from,
        date_to=date_to,
        sort=sort,
        page=page,
        page_size=page_size,
    )


@router.post(
    "",
    response_model=MeetingDetailOut,
    status_code=status.HTTP_201_CREATED,
    responses={422: {"model": ErrorEnvelope}},
    summary="Create a new meeting",
)
def create_meeting(
    payload: MeetingCreateRequest,
    db: Session = Depends(get_db),
) -> MeetingDetailOut:
    return MeetingService(db).create_meeting(payload)


@router.get(
    "/{meeting_id}",
    response_model=MeetingDetailOut,
    responses={404: {"model": ErrorEnvelope}},
    summary="Get full meeting detail including speaker analytics",
)
def get_meeting(
    meeting_id: str,
    db: Session = Depends(get_db),
) -> MeetingDetailOut:
    return MeetingService(db).get_meeting_detail(meeting_id)


@router.patch(
    "/{meeting_id}",
    response_model=MeetingDetailOut,
    responses={404: {"model": ErrorEnvelope}, 409: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Update meeting metadata with optimistic concurrency",
)
def update_meeting(
    meeting_id: str,
    payload: MeetingUpdateRequest,
    db: Session = Depends(get_db),
) -> MeetingDetailOut:
    return MeetingService(db).update_meeting(meeting_id, payload)


@router.delete(
    "/{meeting_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"model": ErrorEnvelope}},
    summary="Delete a meeting and cascade dependent records",
)
def delete_meeting(
    meeting_id: str,
    db: Session = Depends(get_db),
) -> Response:
    MeetingService(db).delete_meeting(meeting_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
