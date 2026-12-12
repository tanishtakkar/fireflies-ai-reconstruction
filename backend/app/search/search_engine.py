from __future__ import annotations

import logging
import re
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class SearchHit:
    category: str  # meeting | transcript | summary | task
    entity_id: str
    meeting_id: str
    meeting_title: str
    snippet: str
    speaker_label: str | None = None
    timestamp_ms: int | None = None
    rank: float = 0.0


def build_safe_fts5_query(raw_query: str) -> str:
    """Normalize user text into safe quoted FTS5 prefix tokens to prevent syntax crashes."""
    tokens = re.findall(r"[A-Za-z0-9_]+", raw_query.strip())
    if not tokens:
        return ""
    return " ".join(f'"{tok}"*' for tok in tokens[:8])


class WorkspaceSearchEngine:
    def __init__(self, db: Session) -> None:
        self.db = db

    def search(
        self,
        raw_query: str,
        *,
        scope: str = "all",
        limit: int = 20,
        force_like_fallback: bool = False,
    ) -> tuple[list[SearchHit], str]:
        cleaned = raw_query.strip()
        if not cleaned:
            return [], "empty"

        fts_expr = build_safe_fts5_query(cleaned)
        if not force_like_fallback and fts_expr:
            try:
                hits = self._search_fts5(fts_expr, scope=scope, limit=limit)
                return hits, "fts5"
            except OperationalError as exc:
                logger.warning("FTS5 search failed; falling back to parameterized LIKE", exc_info=exc)

        hits = self._search_like(cleaned, scope=scope, limit=limit)
        return hits, "like_fallback"

    def _search_fts5(self, fts_expr: str, *, scope: str, limit: int) -> list[SearchHit]:
        hits: list[SearchHit] = []

        if scope in ("all", "meetings"):
            rows = self.db.execute(
                text(
                    """
                    SELECT
                        f.entity_id,
                        m.title,
                        snippet(fts_meetings, 1, '[', ']', '...', 12) AS title_snip,
                        snippet(fts_meetings, 2, '[', ']', '...', 16) AS desc_snip,
                        bm25(fts_meetings) AS score
                    FROM fts_meetings f
                    JOIN meetings m ON m.id = f.entity_id
                    WHERE fts_meetings MATCH :q
                    ORDER BY score
                    LIMIT :lim
                    """
                ),
                {"q": fts_expr, "lim": limit},
            ).fetchall()
            for r in rows:
                snip = r[3] if "[" in str(r[3]) else r[2]
                hits.append(
                    SearchHit(
                        category="meeting",
                        entity_id=str(r[0]),
                        meeting_id=str(r[0]),
                        meeting_title=str(r[1]),
                        snippet=str(snip),
                        rank=float(r[4]),
                    )
                )

        if scope in ("all", "transcripts"):
            rows = self.db.execute(
                text(
                    """
                    SELECT
                        f.entity_id,
                        f.meeting_id,
                        m.title,
                        f.speaker_label,
                        f.start_ms,
                        snippet(fts_transcript_segments, 4, '[', ']', '...', 18) AS snip,
                        bm25(fts_transcript_segments) AS score
                    FROM fts_transcript_segments f
                    JOIN meetings m ON m.id = f.meeting_id
                    WHERE fts_transcript_segments MATCH :q
                    ORDER BY score
                    LIMIT :lim
                    """
                ),
                {"q": fts_expr, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="transcript",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        speaker_label=str(r[3]),
                        timestamp_ms=int(r[4]) if r[4] is not None else None,
                        snippet=str(r[5]),
                        rank=float(r[6]),
                    )
                )

        if scope in ("all", "summaries"):
            rows = self.db.execute(
                text(
                    """
                    SELECT
                        f.entity_id,
                        f.meeting_id,
                        m.title,
                        snippet(fts_summaries, 2, '[', ']', '...', 18) AS snip,
                        bm25(fts_summaries) AS score
                    FROM fts_summaries f
                    JOIN meetings m ON m.id = f.meeting_id
                    WHERE fts_summaries MATCH :q
                    ORDER BY score
                    LIMIT :lim
                    """
                ),
                {"q": fts_expr, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="summary",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        snippet=str(r[3]),
                        rank=float(r[4]),
                    )
                )

        if scope in ("all", "tasks"):
            rows = self.db.execute(
                text(
                    """
                    SELECT
                        f.entity_id,
                        f.meeting_id,
                        m.title,
                        snippet(fts_action_items, 2, '[', ']', '...', 16) AS snip,
                        bm25(fts_action_items) AS score
                    FROM fts_action_items f
                    JOIN meetings m ON m.id = f.meeting_id
                    WHERE fts_action_items MATCH :q
                    ORDER BY score
                    LIMIT :lim
                    """
                ),
                {"q": fts_expr, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="task",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        snippet=str(r[3]),
                        rank=float(r[4]),
                    )
                )

        hits.sort(key=lambda h: h.rank)
        return hits[:limit]

    def _search_like(self, raw_query: str, *, scope: str, limit: int) -> list[SearchHit]:
        pattern = f"%{raw_query.lower()}%"
        hits: list[SearchHit] = []

        if scope in ("all", "meetings"):
            rows = self.db.execute(
                text(
                    """
                    SELECT id, title, COALESCE(description, title)
                    FROM meetings
                    WHERE lower(title) LIKE :p OR lower(COALESCE(description, '')) LIKE :p
                    LIMIT :lim
                    """
                ),
                {"p": pattern, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="meeting",
                        entity_id=str(r[0]),
                        meeting_id=str(r[0]),
                        meeting_title=str(r[1]),
                        snippet=str(r[2])[:180],
                    )
                )

        if scope in ("all", "transcripts"):
            rows = self.db.execute(
                text(
                    """
                    SELECT ts.id, ts.meeting_id, m.title, ts.speaker_label, ts.start_ms, ts.text
                    FROM transcript_segments ts
                    JOIN meetings m ON m.id = ts.meeting_id
                    WHERE lower(ts.text) LIKE :p OR lower(ts.speaker_label) LIKE :p
                    LIMIT :lim
                    """
                ),
                {"p": pattern, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="transcript",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        speaker_label=str(r[3]),
                        timestamp_ms=int(r[4]),
                        snippet=str(r[5])[:180],
                    )
                )

        if scope in ("all", "summaries"):
            rows = self.db.execute(
                text(
                    """
                    SELECT s.id, s.meeting_id, m.title, s.overview
                    FROM summaries s
                    JOIN meetings m ON m.id = s.meeting_id
                    WHERE lower(s.overview) LIKE :p OR lower(s.keywords_json) LIKE :p
                    LIMIT :lim
                    """
                ),
                {"p": pattern, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="summary",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        snippet=str(r[3])[:180],
                    )
                )

        if scope in ("all", "tasks"):
            rows = self.db.execute(
                text(
                    """
                    SELECT a.id, a.meeting_id, m.title, a.title
                    FROM action_items a
                    JOIN meetings m ON m.id = a.meeting_id
                    WHERE lower(a.title) LIKE :p OR lower(COALESCE(a.assignee_name, '')) LIKE :p
                    LIMIT :lim
                    """
                ),
                {"p": pattern, "lim": limit},
            ).fetchall()
            for r in rows:
                hits.append(
                    SearchHit(
                        category="task",
                        entity_id=str(r[0]),
                        meeting_id=str(r[1]),
                        meeting_title=str(r[2]),
                        snippet=str(r[3])[:180],
                    )
                )

        return hits[:limit]
