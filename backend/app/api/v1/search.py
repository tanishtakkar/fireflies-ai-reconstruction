from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.health import ErrorEnvelope
from app.schemas.workspace import SearchResponseOut
from app.services.search_service import SearchService

router = APIRouter(prefix="/search", tags=["Search"])


@router.get(
    "",
    response_model=SearchResponseOut,
    responses={422: {"model": ErrorEnvelope}},
    summary="Global FTS5 search across meetings, transcripts, summaries, and tasks",
)
def search_workspace(
    q: str = Query(..., min_length=1, description="Search query string"),
    scope: str = Query(default="all", pattern="^(all|meetings|transcripts|summaries|tasks)$"),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> SearchResponseOut:
    return SearchService(db).search_workspace(q=q, scope=scope, limit=limit)
