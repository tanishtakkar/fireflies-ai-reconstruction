"""Controlled allow-listed tool executor delegating strictly to existing application services."""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from datetime import date
from typing import Any

from pydantic import ValidationError as PydanticValidationError
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.models.meeting import Meeting
from app.models.task import ActionItem
from app.schemas.task import ActionItemCreateRequest, ActionItemUpdateRequest
from app.services.ai.tool_registry import (
    CompleteTaskArgs,
    CreateTaskArgs,
    ListTasksArgs,
    MeetingIdArgs,
    SearchMeetingsArgs,
    SearchTranscriptArgs,
    TOOL_ARG_SCHEMAS,
    UpdateTaskArgs,
    WRITE_CONFIRMATION_TOOLS,
)
from app.services.dashboard_ext_service import BriefsAndAnalyticsService
from app.services.meeting_service import MeetingService
from app.services.search_service import SearchService
from app.services.summary_service import SummaryService
from app.services.task_service import TaskService

logger = logging.getLogger(__name__)

MAX_TOOL_OUTPUT_CHARS = 8_000


def _format_ms(ms: int | None) -> str | None:
    if ms is None or ms < 0:
        return None
    total_sec = ms // 1000
    mins = total_sec // 60
    secs = total_sec % 60
    return f"{mins:02d}:{secs:02d}"


def _truncate_output(data: dict[str, Any]) -> str:
    serialized = json.dumps(data, default=str)
    if len(serialized) <= MAX_TOOL_OUTPUT_CHARS:
        return serialized
    return json.dumps(
        {
            "truncated": True,
            "preview": serialized[: MAX_TOOL_OUTPUT_CHARS - 80],
        }
    )


@dataclass(slots=True)
class ToolExecutionOutcome:
    tool_name: str
    ok: bool
    requires_confirmation: bool
    output_json: str
    summary: str
    proposed_action: dict[str, Any] | None = None


class ToolExecutor:
    """Executes allow-listed read-only tools immediately and stages write tools for user confirmation."""

    def __init__(self) -> None:
        self._briefs = BriefsAndAnalyticsService()

    def execute(self, db: Session, tool_name: str, arguments_json: str) -> ToolExecutionOutcome:
        if tool_name not in TOOL_ARG_SCHEMAS:
            logger.warning("Blocked disallowed tool call", extra={"tool_name": tool_name})
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=False,
                requires_confirmation=False,
                output_json=json.dumps({"error": f"Tool '{tool_name}' is not allow-listed."}),
                summary=f"Disallowed tool: {tool_name}",
            )

        schema_cls = TOOL_ARG_SCHEMAS[tool_name]
        try:
            raw_args = json.loads(arguments_json) if arguments_json.strip() else {}
            if not isinstance(raw_args, dict):
                raise ValueError("Tool arguments must be a JSON object.")
            validated = schema_cls.model_validate(raw_args)
        except (json.JSONDecodeError, ValueError, PydanticValidationError) as exc:
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=False,
                requires_confirmation=False,
                output_json=json.dumps({"error": f"Invalid arguments for {tool_name}: {exc}"}),
                summary=f"Invalid arguments for {tool_name}",
            )

        # Write tools NEVER mutate directly — they stage a confirmation proposal
        if tool_name in WRITE_CONFIRMATION_TOOLS:
            return self._stage_write_proposal(db, tool_name, validated)

        try:
            payload, summary = self._run_read_tool(db, tool_name, validated)
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=True,
                requires_confirmation=False,
                output_json=_truncate_output(payload),
                summary=summary,
            )
        except AppError as exc:
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=False,
                requires_confirmation=False,
                output_json=json.dumps({"error": exc.message, "code": exc.code}),
                summary=exc.message,
            )
        except Exception as exc:
            logger.exception("Tool execution failed", extra={"tool_name": tool_name})
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=False,
                requires_confirmation=False,
                output_json=json.dumps({"error": f"Tool execution error: {type(exc).__name__}"}),
                summary=f"Failed running {tool_name}",
            )

    def _run_read_tool(self, db: Session, tool_name: str, args: Any) -> tuple[dict[str, Any], str]:
        if tool_name == "search_meetings":
            a: SearchMeetingsArgs = args
            res = MeetingService(db).list_meetings(
                q=a.query.strip() or None,
                status=a.status,
                topic=a.topic,
                page=1,
                page_size=a.limit,
            )
            items = [
                {
                    "id": m.id,
                    "title": m.title,
                    "platform": m.platform,
                    "status": m.status,
                    "started_at": m.started_at.isoformat(),
                    "duration_minutes": round(m.duration_ms / 60000, 1),
                    "participants": [p.display_name for p in m.participants],
                    "topics": [t.name for t in m.topics],
                    "open_task_count": m.open_task_count,
                }
                for m in res.items
            ]
            return (
                {"total": res.total, "meetings": items},
                f"Found {res.total} meeting(s)",
            )

        if tool_name == "get_meeting_details":
            a_mid: MeetingIdArgs = args
            detail = MeetingService(db).get_meeting_detail(a_mid.meeting_id)
            return (
                {
                    "id": detail.id,
                    "title": detail.title,
                    "description": detail.description,
                    "platform": detail.platform,
                    "status": detail.status,
                    "started_at": detail.started_at.isoformat(),
                    "duration_minutes": round(detail.duration_ms / 60000, 1),
                    "participants": [p.display_name for p in detail.participants],
                    "topics": [t.name for t in detail.topics],
                    "segment_count": detail.segment_count,
                    "open_task_count": detail.open_task_count,
                },
                f"Loaded details for {detail.title}",
            )

        if tool_name == "search_transcript":
            a_st: SearchTranscriptArgs = args
            res = SearchService(db).search_workspace(q=a_st.query, scope="all", limit=a_st.limit)
            hits = res.hits
            if a_st.meeting_id:
                hits = [h for h in hits if h.meeting_id == a_st.meeting_id]
            formatted = [
                {
                    "meeting_id": h.meeting_id,
                    "meeting_title": h.meeting_title,
                    "category": h.category,
                    "speaker": h.speaker_label,
                    "timestamp": _format_ms(h.timestamp_ms),
                    "timestamp_ms": h.timestamp_ms,
                    "snippet": h.snippet,
                }
                for h in hits
            ]
            return (
                {"engine": res.engine, "total": len(formatted), "hits": formatted},
                f"Found {len(formatted)} transcript/summary match(es)",
            )

        if tool_name == "get_meeting_summary":
            a_sum: MeetingIdArgs = args
            summary = SummaryService(db).get_summary(a_sum.meeting_id)
            sections = [
                {
                    "type": s.section_type,
                    "title": s.title,
                    "content": s.content,
                    "timestamp": _format_ms(s.start_ms),
                }
                for s in summary.sections
            ]
            return (
                {
                    "meeting_id": summary.meeting_id,
                    "overview": summary.overview,
                    "keywords": summary.keywords,
                    "sections": sections,
                },
                f"Loaded summary with {len(sections)} section(s)",
            )

        if tool_name == "get_meeting_chapters":
            a_ch: MeetingIdArgs = args
            summary = SummaryService(db).get_summary(a_ch.meeting_id)
            chapters = [
                {
                    "title": s.title,
                    "content": s.content,
                    "timestamp": _format_ms(s.start_ms),
                    "start_ms": s.start_ms,
                }
                for s in summary.sections
                if s.section_type == "chapter"
            ]
            return (
                {"meeting_id": summary.meeting_id, "chapters": chapters},
                f"Loaded {len(chapters)} chapter(s)",
            )

        if tool_name == "list_tasks":
            a_lt: ListTasksArgs = args
            tasks = TaskService(db).list_tasks(
                meeting_id=a_lt.meeting_id,
                status=a_lt.status,
                priority=a_lt.priority,
                q=a_lt.query,
            )
            items = [
                {
                    "id": t.id,
                    "meeting_id": t.meeting_id,
                    "title": t.title,
                    "assignee_name": t.assignee_name,
                    "status": t.status,
                    "priority": t.priority,
                    "due_date": t.due_date.isoformat() if t.due_date else None,
                    "timestamp": _format_ms(t.source_timestamp_ms),
                    "version": t.version,
                }
                for t in tasks[:25]
            ]
            return ({"total": len(tasks), "tasks": items}, f"Found {len(tasks)} action item(s)")

        if tool_name == "get_daily_brief":
            brief = self._briefs.get_daily_brief(db)
            return (brief.model_dump(mode="json"), "Compiled Daily Brief")

        if tool_name == "get_meeting_prep":
            prep = self._briefs.get_meeting_prep(db)
            return (prep.model_dump(mode="json"), f"Loaded prep for {len(prep.items)} meeting(s)")

        if tool_name == "get_workspace_analytics":
            analytics = self._briefs.get_analytics_overview(db)
            return (analytics.model_dump(mode="json"), "Loaded workspace analytics")

        raise ValueError(f"Unhandled read tool: {tool_name}")

    def _stage_write_proposal(self, db: Session, tool_name: str, args: Any) -> ToolExecutionOutcome:
        if tool_name == "create_task":
            a: CreateTaskArgs = args
            meeting = db.get(Meeting, a.meeting_id)
            if meeting is None:
                return ToolExecutionOutcome(
                    tool_name=tool_name,
                    ok=False,
                    requires_confirmation=False,
                    output_json=json.dumps({"error": f"Meeting '{a.meeting_id}' not found. Ask the user which meeting this task belongs to."}),
                    summary="Target meeting not found",
                )
            proposal = {
                "action_type": "create_task",
                "summary": f"Create task \"{a.title}\" in \"{meeting.title}\"",
                "meeting_title": meeting.title,
                "arguments": a.model_dump(mode="json"),
            }
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=True,
                requires_confirmation=True,
                output_json=json.dumps(
                    {
                        "status": "pending_confirmation",
                        "message": "Action staged for explicit user confirmation in the UI. Present the proposed task clearly and ask the user to click Confirm.",
                        "proposal": proposal,
                    }
                ),
                summary=proposal["summary"],
                proposed_action=proposal,
            )

        if tool_name == "update_task":
            a_u: UpdateTaskArgs = args
            task = db.get(ActionItem, a_u.task_id)
            if task is None:
                return ToolExecutionOutcome(
                    tool_name=tool_name,
                    ok=False,
                    requires_confirmation=False,
                    output_json=json.dumps({"error": f"Task '{a_u.task_id}' not found."}),
                    summary="Target task not found",
                )
            proposal = {
                "action_type": "update_task",
                "summary": f"Update task \"{task.title}\"",
                "current_title": task.title,
                "arguments": a_u.model_dump(mode="json"),
            }
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=True,
                requires_confirmation=True,
                output_json=json.dumps(
                    {
                        "status": "pending_confirmation",
                        "message": "Task update staged for explicit user confirmation in the UI.",
                        "proposal": proposal,
                    }
                ),
                summary=proposal["summary"],
                proposed_action=proposal,
            )

        if tool_name == "complete_task":
            a_c: CompleteTaskArgs = args
            task = db.get(ActionItem, a_c.task_id)
            if task is None:
                return ToolExecutionOutcome(
                    tool_name=tool_name,
                    ok=False,
                    requires_confirmation=False,
                    output_json=json.dumps({"error": f"Task '{a_c.task_id}' not found."}),
                    summary="Target task not found",
                )
            proposal = {
                "action_type": "complete_task",
                "summary": f"Mark task \"{task.title}\" as completed",
                "current_title": task.title,
                "arguments": a_c.model_dump(mode="json"),
            }
            return ToolExecutionOutcome(
                tool_name=tool_name,
                ok=True,
                requires_confirmation=True,
                output_json=json.dumps(
                    {
                        "status": "pending_confirmation",
                        "message": "Task completion staged for explicit user confirmation in the UI.",
                        "proposal": proposal,
                    }
                ),
                summary=proposal["summary"],
                proposed_action=proposal,
            )

        raise ValueError(f"Unhandled write tool: {tool_name}")

    def execute_confirmed_action(
        self, db: Session, action_type: str, arguments: dict[str, Any]
    ) -> dict[str, Any]:
        """Executes a previously staged write action AFTER explicit user confirmation."""
        if action_type == "create_task":
            a = CreateTaskArgs.model_validate(arguments)
            parsed_due = date.fromisoformat(a.due_date) if a.due_date else None
            created = TaskService(db).create_task(
                a.meeting_id,
                ActionItemCreateRequest(
                    title=a.title,
                    assignee_name=a.assignee_name,
                    priority=a.priority,
                    status="open",
                    due_date=parsed_due,
                ),
            )
            return {
                "executed": True,
                "action_type": "create_task",
                "message": f"Created action item \"{created.title}\".",
                "task": created.model_dump(mode="json"),
            }

        if action_type == "update_task":
            a_u = UpdateTaskArgs.model_validate(arguments)
            task = db.get(ActionItem, a_u.task_id)
            if task is None:
                raise AppError(f"Task '{a_u.task_id}' not found.", code="NOT_FOUND", status_code=404)
            parsed_due = date.fromisoformat(a_u.due_date) if a_u.due_date else None
            updated = TaskService(db).update_task(
                a_u.task_id,
                ActionItemUpdateRequest(
                    expected_version=task.version,
                    title=a_u.title,
                    assignee_name=a_u.assignee_name,
                    priority=a_u.priority,
                    status=a_u.status,
                    due_date=parsed_due,
                ),
            )
            return {
                "executed": True,
                "action_type": "update_task",
                "message": f"Updated action item \"{updated.title}\".",
                "task": updated.model_dump(mode="json"),
            }

        if action_type == "complete_task":
            a_c = CompleteTaskArgs.model_validate(arguments)
            task = db.get(ActionItem, a_c.task_id)
            if task is None:
                raise AppError(f"Task '{a_c.task_id}' not found.", code="NOT_FOUND", status_code=404)
            updated = TaskService(db).update_task(
                a_c.task_id,
                ActionItemUpdateRequest(
                    expected_version=task.version,
                    status="completed",
                ),
            )
            return {
                "executed": True,
                "action_type": "complete_task",
                "message": f"Marked \"{updated.title}\" as completed.",
                "task": updated.model_dump(mode="json"),
            }

        raise AppError(f"Unsupported confirmed action '{action_type}'.", code="BAD_REQUEST", status_code=400)
