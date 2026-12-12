"""AskFred conversation persistence, rate limiting, and SSE streaming orchestrator."""
from __future__ import annotations

import asyncio
import json
import logging
import time
from collections import deque
from typing import Any, AsyncIterator

from sqlalchemy import func, select
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings
from app.core.exceptions import NotFoundError, ValidationDomainError
from app.models.chat import ChatConversation, ChatMessage
from app.models.meeting import utc_now
from app.services.ai.prompt_builder import (
    ASKFRED_SYSTEM_PROMPT,
    build_input_items,
    derive_conversation_title,
)
from app.services.ai.provider import (
    AINotConfiguredError,
    AIProvider,
    AIProviderError,
    ProviderTextDelta,
    ProviderTurnComplete,
)
from app.services.ai.tool_executor import ToolExecutor
from app.services.ai.tool_registry import TOOL_STATUS_LABELS, get_openai_tool_definitions

logger = logging.getLogger(__name__)


class SlidingWindowRateLimiter:
    """Simple per-process sliding-window rate limiter for chat generation requests."""

    def __init__(self, max_per_minute: int) -> None:
        self._max = max(1, max_per_minute)
        self._timestamps: deque[float] = deque()

    def allow(self) -> bool:
        now = time.monotonic()
        cutoff = now - 60.0
        while self._timestamps and self._timestamps[0] < cutoff:
            self._timestamps.popleft()
        if len(self._timestamps) >= self._max:
            return False
        self._timestamps.append(now)
        return True


def _sse(event_name: str, payload: dict[str, Any]) -> str:
    return f"event: {event_name}\ndata: {json.dumps(payload, default=str)}\n\n"


class ConversationService:
    """Manages persistent SQLite AskFred conversations and streaming LLM turns."""

    def __init__(
        self,
        settings: Settings,
        provider: AIProvider,
        tool_executor: ToolExecutor | None = None,
    ) -> None:
        self._settings = settings
        self._provider = provider
        self._tools = tool_executor or ToolExecutor()
        self._limiter = SlidingWindowRateLimiter(settings.chat_rate_limit_per_minute)

    @property
    def provider(self) -> AIProvider:
        return self._provider

    def get_status(self) -> dict[str, Any]:
        return {
            "configured": self._provider.is_configured,
            "provider": "openai_responses",
            "model": self._provider.model_name,
            "max_output_tokens": self._settings.openai_max_output_tokens,
            "max_history_messages": self._settings.openai_max_history_messages,
            "tools_count": len(get_openai_tool_definitions()),
            "message": (
                f"AskFred is ready ({self._provider.model_name})."
                if self._provider.is_configured
                else "AskFred AI is not configured. Add OPENAI_API_KEY to backend/.env and restart the backend."
            ),
        }

    # --- Conversation CRUD (sync SQLite) ---
    def create_conversation(self, db: Session, title: str | None = None) -> ChatConversation:
        conv = ChatConversation(title=(title or "New Chat").strip() or "New Chat")
        db.add(conv)
        db.commit()
        db.refresh(conv)
        return conv

    def list_conversations(self, db: Session, limit: int = 50) -> list[tuple[ChatConversation, int]]:
        convs = list(
            db.scalars(
                select(ChatConversation)
                .where(ChatConversation.archived_at.is_(None))
                .order_by(ChatConversation.updated_at.desc())
                .limit(limit)
            ).all()
        )
        counts_rows = db.execute(
            select(ChatMessage.conversation_id, func.count(ChatMessage.id)).group_by(
                ChatMessage.conversation_id
            )
        ).all()
        counts = {str(cid): int(cnt) for cid, cnt in counts_rows}
        return [(c, counts.get(c.id, 0)) for c in convs]

    def get_conversation_with_messages(
        self, db: Session, conversation_id: str
    ) -> tuple[ChatConversation, list[ChatMessage]]:
        conv = db.get(ChatConversation, conversation_id)
        if conv is None or conv.archived_at is not None:
            raise NotFoundError(f"Conversation '{conversation_id}' not found.")
        msgs = list(
            db.scalars(
                select(ChatMessage)
                .where(ChatMessage.conversation_id == conversation_id)
                .order_by(ChatMessage.created_at.asc())
            ).all()
        )
        return conv, msgs

    def rename_conversation(self, db: Session, conversation_id: str, title: str) -> ChatConversation:
        conv = db.get(ChatConversation, conversation_id)
        if conv is None or conv.archived_at is not None:
            raise NotFoundError(f"Conversation '{conversation_id}' not found.")
        cleaned = title.strip()
        if not cleaned:
            raise ValidationDomainError("Conversation title cannot be empty.")
        conv.title = cleaned[:200]
        conv.updated_at = utc_now()
        db.commit()
        db.refresh(conv)
        return conv

    def delete_conversation(self, db: Session, conversation_id: str) -> None:
        conv = db.get(ChatConversation, conversation_id)
        if conv is None:
            raise NotFoundError(f"Conversation '{conversation_id}' not found.")
        db.delete(conv)
        db.commit()

    def confirm_action(
        self,
        db: Session,
        conversation_id: str,
        action_type: str,
        arguments: dict[str, Any],
    ) -> dict[str, Any]:
        conv = db.get(ChatConversation, conversation_id)
        if conv is None:
            raise NotFoundError(f"Conversation '{conversation_id}' not found.")

        result = self._tools.execute_confirmed_action(db, action_type, arguments)
        # Persist a clean confirmation message in conversation history
        msg = ChatMessage(
            conversation_id=conversation_id,
            role="assistant",
            content=result["message"],
            model=self._provider.model_name,
            status="completed",
            tool_metadata_json=json.dumps({"confirmed_action": result}),
        )
        conv.updated_at = utc_now()
        db.add(msg)
        db.commit()
        db.refresh(msg)
        return {**result, "message_id": msg.id}

    # --- Streaming Turn Execution ---
    async def stream_message(
        self,
        session_factory: sessionmaker[Session],
        conversation_id: str,
        user_content: str,
    ) -> AsyncIterator[str]:
        cleaned = user_content.strip()
        if not cleaned:
            yield _sse("error", {"code": "VALIDATION_ERROR", "message": "Message cannot be empty."})
            return

        if not self._limiter.allow():
            yield _sse(
                "error",
                {
                    "code": "RATE_LIMITED",
                    "message": "Too many chat requests in a short window. Please wait a moment.",
                },
            )
            return

        # 1. Validate conversation & persist user message + placeholder assistant message
        with session_factory() as db:
            conv = db.get(ChatConversation, conversation_id)
            if conv is None or conv.archived_at is not None:
                yield _sse("error", {"code": "NOT_FOUND", "message": "Conversation not found."})
                return

            existing_count = (
                db.scalar(
                    select(func.count(ChatMessage.id)).where(
                        ChatMessage.conversation_id == conversation_id
                    )
                )
                or 0
            )
            if existing_count == 0 and conv.title in ("New Chat", ""):
                conv.title = derive_conversation_title(cleaned)

            user_msg = ChatMessage(
                conversation_id=conversation_id,
                role="user",
                content=cleaned,
                status="completed",
            )
            db.add(user_msg)
            conv.updated_at = utc_now()
            db.commit()
            db.refresh(user_msg)

            # Check provider configuration AFTER saving user message or return clear not-configured error
            if not self._provider.is_configured:
                err_msg = AINotConfiguredError().message
                err_assistant = ChatMessage(
                    conversation_id=conversation_id,
                    role="assistant",
                    content=err_msg,
                    model=self._provider.model_name,
                    status="error",
                )
                db.add(err_assistant)
                db.commit()
                yield _sse(
                    "error",
                    {
                        "code": "AI_NOT_CONFIGURED",
                        "message": err_msg,
                        "conversation_id": conversation_id,
                        "conversation_title": conv.title,
                    },
                )
                return

            assistant_msg = ChatMessage(
                conversation_id=conversation_id,
                role="assistant",
                content="",
                model=self._provider.model_name,
                status="streaming",
            )
            db.add(assistant_msg)
            db.commit()
            db.refresh(assistant_msg)

            history_rows = list(
                db.scalars(
                    select(ChatMessage)
                    .where(
                        ChatMessage.conversation_id == conversation_id,
                        ChatMessage.id != assistant_msg.id,
                    )
                    .order_by(ChatMessage.created_at.asc())
                ).all()
            )
            input_items = build_input_items(history_rows, self._settings.openai_max_history_messages)
            conv_title = conv.title
            assistant_msg_id = assistant_msg.id
            user_msg_id = user_msg.id

        yield _sse(
            "message_start",
            {
                "conversation_id": conversation_id,
                "conversation_title": conv_title,
                "user_message_id": user_msg_id,
                "assistant_message_id": assistant_msg_id,
                "model": self._provider.model_name,
            },
        )

        accumulated_text = ""
        tool_traces: list[dict[str, Any]] = []
        pending_proposals: list[dict[str, Any]] = []
        total_usage = {"input_tokens": 0, "output_tokens": 0, "total_tokens": 0}
        model_used = self._provider.model_name
        tools_spec = get_openai_tool_definitions()

        try:
            for _iteration in range(self._settings.openai_max_tool_iterations):
                turn_complete: ProviderTurnComplete | None = None

                async for event in self._provider.stream_turn(
                    instructions=ASKFRED_SYSTEM_PROMPT,
                    input_items=input_items,
                    tools=tools_spec,
                    max_output_tokens=self._settings.openai_max_output_tokens,
                ):
                    if isinstance(event, ProviderTextDelta):
                        accumulated_text += event.delta
                        yield _sse("text_delta", {"delta": event.delta})
                    elif isinstance(event, ProviderTurnComplete):
                        turn_complete = event

                if turn_complete is None:
                    break

                model_used = turn_complete.model or model_used
                total_usage["input_tokens"] += turn_complete.input_tokens
                total_usage["output_tokens"] += turn_complete.output_tokens
                total_usage["total_tokens"] += turn_complete.total_tokens

                if not turn_complete.tool_calls:
                    break

                # Append tool calls + tool results to Responses API input_items for next turn
                for tc in turn_complete.tool_calls:
                    status_label = TOOL_STATUS_LABELS.get(tc.name, f"Running {tc.name}")
                    yield _sse(
                        "tool_status",
                        {"call_id": tc.call_id, "tool": tc.name, "label": status_label},
                    )

                    with session_factory() as db:
                        outcome = self._tools.execute(db, tc.name, tc.arguments_json)

                    trace = {
                        "call_id": tc.call_id,
                        "tool": tc.name,
                        "ok": outcome.ok,
                        "requires_confirmation": outcome.requires_confirmation,
                        "summary": outcome.summary,
                    }
                    tool_traces.append(trace)

                    yield _sse("tool_result", trace)

                    if outcome.requires_confirmation and outcome.proposed_action:
                        pending_proposals.append(outcome.proposed_action)
                        yield _sse("confirmation_required", outcome.proposed_action)

                    input_items.append(
                        {
                            "type": "function_call",
                            "call_id": tc.call_id,
                            "name": tc.name,
                            "arguments": tc.arguments_json,
                        }
                    )
                    input_items.append(
                        {
                            "type": "function_call_output",
                            "call_id": tc.call_id,
                            "output": outcome.output_json,
                        }
                    )

            final_status = "pending_confirmation" if pending_proposals else "completed"
            tool_meta = {
                "tools": tool_traces,
                "pending_proposals": pending_proposals,
            }

            with session_factory() as db:
                msg_row = db.get(ChatMessage, assistant_msg_id)
                conv_row = db.get(ChatConversation, conversation_id)
                if msg_row is not None:
                    msg_row.content = accumulated_text.strip()
                    msg_row.model = model_used
                    msg_row.status = final_status
                    msg_row.usage_json = json.dumps(total_usage)
                    msg_row.tool_metadata_json = json.dumps(tool_meta)
                if conv_row is not None:
                    conv_row.updated_at = utc_now()
                db.commit()

            yield _sse(
                "message_complete",
                {
                    "conversation_id": conversation_id,
                    "conversation_title": conv_title,
                    "message_id": assistant_msg_id,
                    "content": accumulated_text.strip(),
                    "model": model_used,
                    "status": final_status,
                    "usage": total_usage,
                    "tools": tool_traces,
                    "pending_proposals": pending_proposals,
                },
            )

        except asyncio.CancelledError:
            with session_factory() as db:
                msg_row = db.get(ChatMessage, assistant_msg_id)
                if msg_row is not None:
                    msg_row.content = accumulated_text.strip()
                    msg_row.status = "cancelled"
                    msg_row.usage_json = json.dumps(total_usage)
                    db.commit()
            raise

        except AIProviderError as exc:
            with session_factory() as db:
                msg_row = db.get(ChatMessage, assistant_msg_id)
                if msg_row is not None:
                    msg_row.content = accumulated_text.strip() or exc.message
                    msg_row.status = "error"
                    db.commit()
            yield _sse("error", {"code": exc.code, "message": exc.message})

        except Exception as exc:
            logger.exception("Unexpected error during chat stream", exc_info=exc)
            with session_factory() as db:
                msg_row = db.get(ChatMessage, assistant_msg_id)
                if msg_row is not None:
                    msg_row.content = accumulated_text.strip() or "An unexpected error occurred while generating a response."
                    msg_row.status = "error"
                    db.commit()
            yield _sse(
                "error",
                {
                    "code": "INTERNAL_ERROR",
                    "message": "An unexpected error occurred while generating a response.",
                },
            )
