"""AI provider protocol, normalized stream events, and provider exceptions."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, AsyncIterator, Protocol


class AIProviderError(Exception):
    """Base error raised by an LLM provider."""

    def __init__(self, message: str, *, code: str = "AI_PROVIDER_ERROR", status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class AINotConfiguredError(AIProviderError):
    def __init__(
        self,
        message: str = "AskFred AI service is not configured. Set GROQ_API_KEY (or OPENAI_API_KEY) in backend/.env.",
    ) -> None:
        super().__init__(message, code="AI_NOT_CONFIGURED", status_code=503)


class AIRateLimitError(AIProviderError):
    def __init__(
        self,
        message: str = "AI provider rate limit or quota exceeded. Please try again shortly.",
        *,
        retry_after_seconds: float | None = None,
    ) -> None:
        super().__init__(message, code="AI_RATE_LIMITED", status_code=429)
        self.retry_after_seconds = retry_after_seconds


@dataclass(slots=True)
class ProviderTextDelta:
    delta: str


@dataclass(slots=True)
class ProviderToolCall:
    call_id: str
    name: str
    arguments_json: str


@dataclass(slots=True)
class ProviderTurnComplete:
    response_id: str | None = None
    model: str | None = None
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0
    tool_calls: list[ProviderToolCall] = field(default_factory=list)


ProviderEvent = ProviderTextDelta | ProviderTurnComplete


class AIProvider(Protocol):
    """Abstract async streaming LLM provider boundary."""

    @property
    def is_configured(self) -> bool: ...

    @property
    def model_name(self) -> str: ...

    def stream_turn(
        self,
        *,
        instructions: str,
        input_items: list[dict[str, Any]],
        tools: list[dict[str, Any]],
        max_output_tokens: int,
    ) -> AsyncIterator[ProviderEvent]: ...
