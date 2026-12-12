"""Factory for selecting the configured AskFred AI provider."""
from __future__ import annotations

from app.core.config import Settings
from app.services.ai.groq_provider import GroqResponsesProvider
from app.services.ai.openai_provider import OpenAIResponsesProvider
from app.services.ai.provider import AIProvider


def build_ai_provider(settings: Settings) -> AIProvider:
    """Instantiate the active LLM provider based on `AI_PROVIDER` setting."""
    if settings.ai_provider == "openai":
        return OpenAIResponsesProvider(settings)
    return GroqResponsesProvider(settings)
