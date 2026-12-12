from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_v1_router
from app.core.config import Settings, get_settings
from app.core.database import build_session_factory, init_sqlite_database
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging
from app.middleware.request_context import RequestContextMiddleware
from app.services.ai.conversation_service import ConversationService
from app.services.ai.openai_provider import OpenAIResponsesProvider


def create_app(settings_override: Settings | None = None) -> FastAPI:
    cfg = settings_override or get_settings()
    configure_logging(cfg.log_level)

    engine, session_factory = build_session_factory(cfg)

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncIterator[None]:
        init_sqlite_database(application.state.engine, cfg.database_url)
        yield
        application.state.engine.dispose()

    application = FastAPI(
        title=cfg.app_name,
        version=cfg.app_version,
        description=(
            "Modular monolithic backend for the Fireflies.ai Full-Stack Product Reconstruction. "
            "Shared demonstration workspace using synthetic seed data."
        ),
        lifespan=lifespan,
    )

    application.state.settings = cfg
    application.state.engine = engine
    application.state.session_factory = session_factory
    application.state.chat_service = ConversationService(cfg, OpenAIResponsesProvider(cfg))

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID"],
    )
    application.add_middleware(RequestContextMiddleware)

    register_exception_handlers(application)
    application.include_router(api_v1_router)

    return application


app = create_app()
