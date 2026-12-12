"""Public landing-page support chat API (isolated from authenticated workspace routes)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse

from app.core.config import Settings, get_settings
from app.core.security import get_client_ip, rate_limiter
from app.schemas.public_support import PublicSupportChatRequest, PublicSupportStatusOut
from app.services.ai.provider import AIProvider
from app.services.ai.public_support_service import PublicSupportService

router = APIRouter(prefix="/public/support", tags=["Public Support Chat"])

_support_service = PublicSupportService()


def _get_provider(request: Request) -> AIProvider:
    return request.app.state.chat_service.provider  # type: ignore[no-any-return]


@router.get("/status", response_model=PublicSupportStatusOut)
def public_support_status(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> PublicSupportStatusOut:
    provider = _get_provider(request)
    provider_label = "openai_responses" if settings.ai_provider == "openai" else "groq_responses"
    return PublicSupportStatusOut(
        operational=bool(provider.is_configured),
        provider=provider_label,
        model=provider.model_name,
    )


@router.post("/chat")
async def public_support_chat(
    payload: PublicSupportChatRequest,
    request: Request,
) -> StreamingResponse:
    client_ip = get_client_ip(request)
    rate_limiter.check(f"public_support:{client_ip}", limit=20, window_seconds=60)

    provider = _get_provider(request)
    # Honor explicit payload.locale or Accept-Language header fallback
    if not payload.locale:
        accept_lang = request.headers.get("accept-language", "").split(",")[0].strip()
        if accept_lang:
            payload = payload.model_copy(update={"locale": accept_lang[:16]})

    return StreamingResponse(
        _support_service.stream_reply(provider, payload),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
