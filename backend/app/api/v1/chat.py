"""Thin FastAPI router for AskFred Conversational AI (REST + SSE streaming)."""
from __future__ import annotations

import hashlib
import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.security import Principal, record_security_event, require_authenticated
from app.models.chat import ChatConversation, ChatMessage
from app.models.security import ConsumedActionProposal, utcnow
from app.schemas.chat import (
    AIStatusOut,
    ChatConversationCreate,
    ChatConversationDetailOut,
    ChatConversationListOut,
    ChatConversationOut,
    ChatConversationRename,
    ChatMessageOut,
    ChatStreamMessageRequest,
    ChatToolTraceOut,
    ChatUsageOut,
    ConfirmActionRequest,
    ConfirmActionResponse,
    ProposedActionOut,
)
from app.services.ai.conversation_service import ConversationService

router = APIRouter(prefix="/chat", tags=["AskFred AI Chat"])


def get_chat_service(request: Request) -> ConversationService:
    return request.app.state.chat_service  # type: ignore[no-any-return]


def _serialize_message(m: ChatMessage) -> ChatMessageOut:
    usage = None
    if m.usage_json:
        try:
            usage = ChatUsageOut.model_validate(json.loads(m.usage_json))
        except Exception:
            usage = None

    tools: list[ChatToolTraceOut] = []
    proposals: list[ProposedActionOut] = []
    if m.tool_metadata_json:
        try:
            meta = json.loads(m.tool_metadata_json)
            if isinstance(meta, dict):
                for t in meta.get("tools", []):
                    tools.append(ChatToolTraceOut.model_validate(t))
                for p in meta.get("pending_proposals", []):
                    proposals.append(ProposedActionOut.model_validate(p))
        except Exception:
            pass

    return ChatMessageOut(
        id=m.id,
        conversation_id=m.conversation_id,
        role=m.role,  # type: ignore[arg-type]
        content=m.content,
        model=m.model,
        status=m.status,  # type: ignore[arg-type]
        usage=usage,
        tools=tools,
        pending_proposals=proposals,
        created_at=m.created_at,
    )


def _serialize_conv(
    c: ChatConversation, count: int, matched_snippet: str | None = None
) -> ChatConversationOut:
    return ChatConversationOut(
        id=c.id,
        title=c.title,
        message_count=count,
        matched_snippet=matched_snippet,
        created_at=c.created_at,
        updated_at=c.updated_at,
    )


@router.get("/status", response_model=AIStatusOut)
def get_ai_status(svc: ConversationService = Depends(get_chat_service)) -> AIStatusOut:
    return AIStatusOut.model_validate(svc.get_status())


@router.get("/conversations", response_model=ChatConversationListOut)
def list_conversations(
    q: str | None = None,
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> ChatConversationListOut:
    rows = svc.list_conversations(db, query=q)
    items = [_serialize_conv(c, cnt, snippet) for c, cnt, snippet in rows]
    return ChatConversationListOut(items=items, total=len(items))


@router.post("/conversations", response_model=ChatConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(
    payload: ChatConversationCreate,
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> ChatConversationOut:
    conv = svc.create_conversation(db, title=payload.title)
    return _serialize_conv(conv, 0)


@router.get("/conversations/{conversation_id}", response_model=ChatConversationDetailOut)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> ChatConversationDetailOut:
    conv, msgs = svc.get_conversation_with_messages(db, conversation_id)
    return ChatConversationDetailOut(
        conversation=_serialize_conv(conv, len(msgs)),
        messages=[_serialize_message(m) for m in msgs],
    )


@router.patch("/conversations/{conversation_id}", response_model=ChatConversationOut)
def rename_conversation(
    conversation_id: str,
    payload: ChatConversationRename,
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> ChatConversationOut:
    conv = svc.rename_conversation(db, conversation_id, payload.title)
    _, msgs = svc.get_conversation_with_messages(db, conversation_id)
    return _serialize_conv(conv, len(msgs))


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> Response:
    svc.delete_conversation(db, conversation_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/conversations/{conversation_id}/messages/stream")
async def stream_conversation_message(
    conversation_id: str,
    payload: ChatStreamMessageRequest,
    request: Request,
    svc: ConversationService = Depends(get_chat_service),
) -> StreamingResponse:
    session_factory = request.app.state.session_factory
    effective_locale = payload.locale or request.headers.get("accept-language")
    generator = svc.stream_message(
        session_factory,
        conversation_id,
        payload.content,
        skill_id=payload.skill_id,
        context_meeting_ids=payload.context_meeting_ids,
        memory_enabled=payload.memory_enabled,
        locale=effective_locale,
    )
    return StreamingResponse(
        generator,
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post(
    "/conversations/{conversation_id}/actions/confirm",
    response_model=ConfirmActionResponse,
)
def confirm_proposed_action(
    conversation_id: str,
    payload: ConfirmActionRequest,
    request: Request,
    principal: Principal = Depends(require_authenticated),
    db: Session = Depends(get_db),
    svc: ConversationService = Depends(get_chat_service),
) -> ConfirmActionResponse:
    # Single-use replay guard: prevent duplicate execution of the same proposal
    raw_key = payload.proposal_id.strip() if getattr(payload, "proposal_id", "") else ""
    if not raw_key:
        canonical = json.dumps(
            {"c": conversation_id, "a": payload.action_type, "args": dict(payload.arguments)},
            sort_keys=True,
        )
        raw_key = hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:48]

    existing = db.scalar(
        select(ConsumedActionProposal).where(ConsumedActionProposal.proposal_id == raw_key)
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This proposed action has already been confirmed and executed.",
        )

    res: dict[str, Any] = svc.confirm_action(
        db,
        conversation_id=conversation_id,
        action_type=payload.action_type,
        arguments=dict(payload.arguments),
    )

    db.add(
        ConsumedActionProposal(
            proposal_id=raw_key,
            action_type=payload.action_type,
            actor_email=principal.user_email,
            created_at=utcnow(),
        )
    )
    db.commit()

    record_security_event(
        db,
        event_type="ai_write_confirmed",
        outcome="success",
        actor_email=principal.user_email,
        actor_role=principal.role,
        request=request,
        resource_type="ai_action",
        resource_id=raw_key,
        details={"action_type": payload.action_type, "conversation_id": conversation_id},
    )

    return ConfirmActionResponse(
        executed=bool(res["executed"]),
        action_type=str(res["action_type"]),
        message=str(res["message"]),
        message_id=str(res["message_id"]),
    )
