from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.exceptions import ValidationDomainError
from app.schemas.workspace import SearchHitOut, SearchResponseOut
from app.search.search_engine import WorkspaceSearchEngine

VALID_SCOPES = {"all", "meetings", "transcripts", "summaries", "tasks"}


class SearchService:
    def __init__(self, db: Session) -> None:
        self.engine = WorkspaceSearchEngine(db)

    def search_workspace(
        self,
        *,
        q: str,
        scope: str = "all",
        limit: int = 20,
        force_like_fallback: bool = False,
    ) -> SearchResponseOut:
        cleaned = q.strip()
        if not cleaned:
            raise ValidationDomainError(
                "Search query 'q' must not be empty.",
                details=[{"field": "q", "issue": "Must contain at least one character"}],
            )
        if scope not in VALID_SCOPES:
            raise ValidationDomainError(
                f"Invalid search scope '{scope}'.",
                details=[{"field": "scope", "issue": f"Must be one of: {', '.join(sorted(VALID_SCOPES))}"}],
            )

        hits, engine_used = self.engine.search(
            cleaned,
            scope=scope,
            limit=limit,
            force_like_fallback=force_like_fallback,
        )
        return SearchResponseOut(
            query=cleaned,
            scope=scope,
            engine=engine_used,
            total=len(hits),
            hits=[
                SearchHitOut(
                    category=h.category,
                    entity_id=h.entity_id,
                    meeting_id=h.meeting_id,
                    meeting_title=h.meeting_title,
                    snippet=h.snippet,
                    speaker_label=h.speaker_label,
                    timestamp_ms=h.timestamp_ms,
                )
                for h in hits
            ],
        )
