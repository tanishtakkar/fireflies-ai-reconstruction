"""Strictly typed Pydantic v2 schemas for AskFred Conversational AI endpoints."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class AIStatusOut(BaseModel):
    configured: bool
    provider: str
    model: str
    max_output_tokens: int
    max_history_messages: int
    tools_count: int
    message: str


class ChatUsageOut(BaseModel):
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0


class ChatToolTraceOut(BaseModel):
    call_id: str
    tool: str
    ok: bool
    requires_confirmation: bool = False
    summary: str


class ProposedActionOut(BaseModel):
    action_type: Literal["create_task", "update_task", "complete_task"]
    summary: str
    meeting_title: str | None = None
    current_title: str | None = None
    arguments: dict[str, str | int | float | bool | None]


class ChatConversationCreate(BaseModel):
    title: str | None = Field(default=None, max_length=200)


class ChatConversationRename(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class ChatConversationOut(BaseModel):
    id: str
    title: str
    message_count: int = 0
    matched_snippet: str | None = None
    created_at: datetime
    updated_at: datetime


class ChatConversationListOut(BaseModel):
    items: list[ChatConversationOut]
    total: int


class ChatMessageOut(BaseModel):
    id: str
    conversation_id: str
    role: Literal["user", "assistant", "system", "tool"]
    content: str
    model: str | None = None
    status: Literal["streaming", "completed", "cancelled", "error", "pending_confirmation"]
    usage: ChatUsageOut | None = None
    tools: list[ChatToolTraceOut] = Field(default_factory=list)
    pending_proposals: list[ProposedActionOut] = Field(default_factory=list)
    created_at: datetime


class ChatConversationDetailOut(BaseModel):
    conversation: ChatConversationOut
    messages: list[ChatMessageOut]


class ChatStreamMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=8000)
    skill_id: str | None = Field(default=None, max_length=64)
    context_meeting_ids: list[str] = Field(default_factory=list, max_length=5)
    memory_enabled: bool = True
    locale: str | None = Field(default=None, max_length=16)


class ConfirmActionRequest(BaseModel):
    action_type: Literal["create_task", "update_task", "complete_task"]
    arguments: dict[str, str | int | float | bool | None]


class ConfirmActionResponse(BaseModel):
    executed: bool
    action_type: str
    message: str
    message_id: str
