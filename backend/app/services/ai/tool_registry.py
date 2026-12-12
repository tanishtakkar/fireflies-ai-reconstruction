"""Strict allow-listed function tool registry and Pydantic argument schemas for AskFred."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


# --- Strict Argument Schemas ---
class SearchMeetingsArgs(BaseModel):
    query: str = Field(default="", max_length=200, description="Keyword or meeting title to search for (leave empty to list recent meetings).")
    status: str | None = Field(default=None, description="Optional status filter: completed, scheduled, processing.")
    topic: str | None = Field(default=None, description="Optional topic slug or name filter.")
    limit: int = Field(default=6, ge=1, le=20)


class MeetingIdArgs(BaseModel):
    meeting_id: str = Field(min_length=4, max_length=64, description="UUID of the target meeting.")


class SearchTranscriptArgs(BaseModel):
    query: str = Field(min_length=1, max_length=200, description="Phrase or keyword to find across transcripts and summaries.")
    meeting_id: str | None = Field(default=None, description="Optional meeting UUID to restrict search.")
    limit: int = Field(default=8, ge=1, le=20)


class ListTasksArgs(BaseModel):
    meeting_id: str | None = Field(default=None, description="Optional meeting UUID to filter tasks.")
    status: Literal["open", "in_progress", "completed"] | None = Field(default=None)
    priority: Literal["low", "medium", "high"] | None = Field(default=None)
    query: str | None = Field(default=None, max_length=200)


class CreateTaskArgs(BaseModel):
    meeting_id: str = Field(min_length=4, max_length=64, description="UUID of the meeting this task belongs to.")
    title: str = Field(min_length=2, max_length=300, description="Clear action item title.")
    assignee_name: str | None = Field(default=None, max_length=120)
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: str | None = Field(default=None, description="Optional YYYY-MM-DD due date.")


class UpdateTaskArgs(BaseModel):
    task_id: str = Field(min_length=4, max_length=64, description="UUID of the task to update.")
    title: str | None = Field(default=None, min_length=2, max_length=300)
    assignee_name: str | None = Field(default=None, max_length=120)
    priority: Literal["low", "medium", "high"] | None = None
    status: Literal["open", "in_progress", "completed"] | None = None
    due_date: str | None = None


class CompleteTaskArgs(BaseModel):
    task_id: str = Field(min_length=4, max_length=64, description="UUID of the task to mark completed.")


class EmptyArgs(BaseModel):
    pass


TOOL_ARG_SCHEMAS: dict[str, type[BaseModel]] = {
    "search_meetings": SearchMeetingsArgs,
    "get_meeting_details": MeetingIdArgs,
    "search_transcript": SearchTranscriptArgs,
    "get_meeting_summary": MeetingIdArgs,
    "get_meeting_chapters": MeetingIdArgs,
    "list_tasks": ListTasksArgs,
    "create_task": CreateTaskArgs,
    "update_task": UpdateTaskArgs,
    "complete_task": CompleteTaskArgs,
    "get_daily_brief": EmptyArgs,
    "get_meeting_prep": EmptyArgs,
    "get_workspace_analytics": EmptyArgs,
}

WRITE_CONFIRMATION_TOOLS: frozenset[str] = frozenset(
    {"create_task", "update_task", "complete_task"}
)

TOOL_STATUS_LABELS: dict[str, str] = {
    "search_meetings": "Searching your meetings",
    "get_meeting_details": "Retrieving meeting details",
    "search_transcript": "Searching meeting transcripts",
    "get_meeting_summary": "Reading meeting summary",
    "get_meeting_chapters": "Loading meeting chapters",
    "list_tasks": "Checking your action items",
    "create_task": "Preparing task proposal for confirmation",
    "update_task": "Preparing task update for confirmation",
    "complete_task": "Preparing task completion for confirmation",
    "get_daily_brief": "Compiling your Daily Brief",
    "get_meeting_prep": "Loading Meeting Prep context",
    "get_workspace_analytics": "Fetching workspace analytics",
}


def _tool_def(name: str, description: str, model: type[BaseModel]) -> dict[str, Any]:
    schema = model.model_json_schema()
    schema.pop("title", None)
    return {
        "type": "function",
        "name": name,
        "description": description,
        "parameters": schema,
    }


def get_openai_tool_definitions() -> list[dict[str, Any]]:
    """Returns OpenAI Responses API function tool definitions for all 12 allow-listed tools."""
    return [
        _tool_def(
            "search_meetings",
            "Search or list stored workspace meetings by title keyword, topic, or status. Use when the user asks about past meetings.",
            SearchMeetingsArgs,
        ),
        _tool_def(
            "get_meeting_details",
            "Retrieve detailed metadata, participants, topics, and counts for a specific meeting UUID.",
            MeetingIdArgs,
        ),
        _tool_def(
            "search_transcript",
            "Full-text search across stored meeting transcripts, quotes, speakers, and summaries with timestamps.",
            SearchTranscriptArgs,
        ),
        _tool_def(
            "get_meeting_summary",
            "Retrieve the overview, keywords, key points, and decisions for a specific meeting UUID.",
            MeetingIdArgs,
        ),
        _tool_def(
            "get_meeting_chapters",
            "Retrieve timestamped chapters for a specific meeting UUID.",
            MeetingIdArgs,
        ),
        _tool_def(
            "list_tasks",
            "List action items / tasks across the workspace or for a specific meeting UUID, optionally filtered by status or priority.",
            ListTasksArgs,
        ),
        _tool_def(
            "create_task",
            "Propose creating a new action item attached to a meeting. Requires explicit user confirmation in the UI before saving.",
            CreateTaskArgs,
        ),
        _tool_def(
            "update_task",
            "Propose updating an existing action item's title, assignee, priority, status, or due date. Requires explicit user confirmation.",
            UpdateTaskArgs,
        ),
        _tool_def(
            "complete_task",
            "Propose marking an existing action item as completed. Requires explicit user confirmation.",
            CompleteTaskArgs,
        ),
        _tool_def(
            "get_daily_brief",
            "Get the workspace Daily Brief summarizing recent meetings, open high-priority tasks, and key decisions.",
            EmptyArgs,
        ),
        _tool_def(
            "get_meeting_prep",
            "Get Meeting Prep briefs with participant history, suggested talking points, and open follow-ups.",
            EmptyArgs,
        ),
        _tool_def(
            "get_workspace_analytics",
            "Get workspace-wide meeting counts, duration totals, task completion rate, top topics, and top speakers.",
            EmptyArgs,
        ),
    ]
