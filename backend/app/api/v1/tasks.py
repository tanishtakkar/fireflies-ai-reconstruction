from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.task import ActionItemCreateRequest, ActionItemOut, ActionItemUpdateRequest
from app.services.task_service import TaskService

router = APIRouter(tags=["Tasks"])


@router.get(
    "/tasks",
    response_model=list[ActionItemOut],
    summary="List action items across all meetings",
)
def list_all_tasks(
    meeting_id: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ActionItemOut]:
    return TaskService(db).list_tasks(
        meeting_id=meeting_id, status=status_filter, priority=priority, q=q
    )


@router.get(
    "/meetings/{meeting_id}/tasks",
    response_model=list[ActionItemOut],
    responses={404: {"model": ErrorEnvelope}},
    summary="List action items for a specific meeting",
)
def list_meeting_tasks(
    meeting_id: str,
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ActionItemOut]:
    return TaskService(db).list_tasks(
        meeting_id=meeting_id, status=status_filter, priority=priority
    )


@router.post(
    "/meetings/{meeting_id}/tasks",
    response_model=ActionItemOut,
    status_code=status.HTTP_201_CREATED,
    responses={404: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Create an action item for a meeting",
)
def create_meeting_task(
    meeting_id: str,
    payload: ActionItemCreateRequest,
    db: Session = Depends(get_db),
) -> ActionItemOut:
    return TaskService(db).create_task(meeting_id, payload)


@router.patch(
    "/tasks/{task_id}",
    response_model=ActionItemOut,
    responses={404: {"model": ErrorEnvelope}, 409: {"model": ErrorEnvelope}, 422: {"model": ErrorEnvelope}},
    summary="Update or complete an action item with optimistic concurrency",
)
def update_task(
    task_id: str,
    payload: ActionItemUpdateRequest,
    db: Session = Depends(get_db),
) -> ActionItemOut:
    return TaskService(db).update_task(task_id, payload)


@router.delete(
    "/tasks/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"model": ErrorEnvelope}},
    summary="Delete an action item",
)
def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
) -> Response:
    TaskService(db).delete_task(task_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
