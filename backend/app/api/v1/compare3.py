"""Thin FastAPI router for COMPARE3: Channels CRUD, AI Skills Preview, Voice Agent Chat, Email Assistant Chat."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.config import Settings, get_settings
from app.core.security import get_client_ip, rate_limiter
from app.schemas.compare3 import (
    AISkillPreviewRequest,
    AISkillPreviewResponse,
    ChannelCreate,
    ChannelListOut,
    ChannelOut,
    ChannelUpdate,
    DemoRequestCreate,
    DemoRequestOut,
    EmailAssistantChatRequest,
    EmailAssistantChatResponse,
    VoiceAgentChatRequest,
    VoiceAgentChatResponse,
)
from app.services.ai.provider import (
    AINotConfiguredError,
    AIProvider,
    AIProviderError,
    AIRateLimitError,
)
from app.services.compare3_service import ChannelService, Compare3AIService, DemoRequestService

router = APIRouter(tags=["COMPARE3"])
public_router = APIRouter(tags=["Public Lead Capture"])

_channels = ChannelService()
_ai = Compare3AIService()
_demo_requests = DemoRequestService()


def _get_provider(request: Request) -> AIProvider:
    return request.app.state.chat_service.provider  # type: ignore[no-any-return]


# --- Persistent Channels ---
@router.get("/channels", response_model=ChannelListOut)
def list_channels(
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> ChannelListOut:
    return _channels.list_channels(db, q=q)


@router.post("/channels", response_model=ChannelOut, status_code=status.HTTP_201_CREATED)
def create_channel(payload: ChannelCreate, db: Session = Depends(get_db)) -> ChannelOut:
    return _channels.create_channel(db, payload)


@router.get("/channels/{channel_id}", response_model=ChannelOut)
def get_channel(channel_id: str, db: Session = Depends(get_db)) -> ChannelOut:
    return _channels.get_channel(db, channel_id)


@router.patch("/channels/{channel_id}", response_model=ChannelOut)
def update_channel(
    channel_id: str,
    payload: ChannelUpdate,
    db: Session = Depends(get_db),
) -> ChannelOut:
    return _channels.update_channel(db, channel_id, payload)


@router.delete("/channels/{channel_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_channel(channel_id: str, db: Session = Depends(get_db)) -> Response:
    _channels.delete_channel(db, channel_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/channels/{channel_id}/meetings/{meeting_id}", response_model=ChannelOut)
def add_meeting_to_channel(
    channel_id: str,
    meeting_id: str,
    db: Session = Depends(get_db),
) -> ChannelOut:
    return _channels.add_meeting(db, channel_id, meeting_id)


@router.delete("/channels/{channel_id}/meetings/{meeting_id}", response_model=ChannelOut)
def remove_meeting_from_channel(
    channel_id: str,
    meeting_id: str,
    db: Session = Depends(get_db),
) -> ChannelOut:
    return _channels.remove_meeting(db, channel_id, meeting_id)


# --- AI Skills Preview ---
@router.post("/ai-skills/preview", response_model=AISkillPreviewResponse)
async def preview_ai_skill(
    payload: AISkillPreviewRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AISkillPreviewResponse:
    return await _ai.preview_skill(db, _get_provider(request), payload.prompt, payload.meeting_ids)


# --- Voice Agent Conversational Builder ---
@router.post("/voice-agents/chat", response_model=VoiceAgentChatResponse)
async def voice_agent_chat(
    payload: VoiceAgentChatRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> VoiceAgentChatResponse:
    try:
        return await _ai.voice_agent_chat(db, _get_provider(request), payload)
    except AINotConfiguredError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=exc.message) from exc
    except AIRateLimitError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=exc.message) from exc
    except AIProviderError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=exc.message) from exc


# --- Email Assistant Conversational AI ---
@router.post("/email-assistant/chat", response_model=EmailAssistantChatResponse)
async def email_assistant_chat(
    payload: EmailAssistantChatRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> EmailAssistantChatResponse:
    try:
        return await _ai.email_assistant_chat(db, _get_provider(request), payload)
    except AINotConfiguredError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=exc.message) from exc
    except AIRateLimitError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=exc.message) from exc
    except AIProviderError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=exc.message) from exc


# --- Local Demo Requests (Public, Rate-Limited) ---
@public_router.post("/demo-requests", response_model=DemoRequestOut, status_code=status.HTTP_201_CREATED)
def submit_demo_request(
    payload: DemoRequestCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> DemoRequestOut:
    cfg: Settings = getattr(request.app.state, "settings", None) or get_settings()
    rate_limiter.check(
        f"demo-requests:{get_client_ip(request)}",
        cfg.demo_request_rate_limit_per_minute,
        60,
    )
    return _demo_requests.create_or_get(db, payload)
