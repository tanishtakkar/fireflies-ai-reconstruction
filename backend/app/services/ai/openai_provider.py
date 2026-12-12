"""Official OpenAI Responses API async streaming provider."""
from __future__ import annotations

import logging
from typing import Any, AsyncIterator

import openai
from openai import AsyncOpenAI

from app.core.config import Settings
from app.services.ai.provider import (
    AINotConfiguredError,
    AIProviderError,
    AIRateLimitError,
    ProviderEvent,
    ProviderTextDelta,
    ProviderToolCall,
    ProviderTurnComplete,
)

logger = logging.getLogger(__name__)


class OpenAIResponsesProvider:
    """Streams conversational turns and function calls via the official OpenAI Responses API."""

    def __init__(self, settings: Settings) -> None:
        self._api_key = settings.openai_api_key.strip()
        self._model = settings.openai_model.strip() or "gpt-4.1-mini"
        self._timeout = settings.openai_timeout_seconds
        self._client: AsyncOpenAI | None = None

    @property
    def provider_name(self) -> str:
        return "openai_responses"

    @property
    def is_configured(self) -> bool:
        return bool(self._api_key)

    @property
    def model_name(self) -> str:
        return self._model

    def _get_client(self) -> AsyncOpenAI:
        if not self._api_key:
            raise AINotConfiguredError()
        if self._client is None:
            # Bounded retry policy (max_retries=1) and explicit timeout; API key is never logged.
            self._client = AsyncOpenAI(
                api_key=self._api_key,
                timeout=self._timeout,
                max_retries=1,
            )
        return self._client

    async def stream_turn(
        self,
        *,
        instructions: str,
        input_items: list[dict[str, Any]],
        tools: list[dict[str, Any]],
        max_output_tokens: int,
    ) -> AsyncIterator[ProviderEvent]:
        client = self._get_client()

        try:
            stream = await client.responses.create(
                model=self._model,
                instructions=instructions,
                input=input_items,  # type: ignore[arg-type]
                tools=tools if tools else openai.NOT_GIVEN,  # type: ignore[arg-type]
                max_output_tokens=max_output_tokens,
                stream=True,
            )

            tool_calls: list[ProviderToolCall] = []
            response_id: str | None = None
            model_used: str = self._model
            input_tokens = 0
            output_tokens = 0
            total_tokens = 0

            async for event in stream:
                etype = getattr(event, "type", "")

                if etype == "response.output_text.delta":
                    delta = getattr(event, "delta", "")
                    if delta:
                        yield ProviderTextDelta(delta=delta)

                elif etype == "response.output_item.done":
                    item = getattr(event, "item", None)
                    if item is not None and getattr(item, "type", None) == "function_call":
                        call_id = getattr(item, "call_id", None) or getattr(item, "id", "")
                        name = getattr(item, "name", "")
                        arguments = getattr(item, "arguments", "{}")
                        if name:
                            tool_calls.append(
                                ProviderToolCall(
                                    call_id=str(call_id),
                                    name=str(name),
                                    arguments_json=str(arguments),
                                )
                            )

                elif etype == "response.completed":
                    resp = getattr(event, "response", None)
                    if resp is not None:
                        response_id = getattr(resp, "id", None)
                        model_used = getattr(resp, "model", None) or self._model
                        usage = getattr(resp, "usage", None)
                        if usage is not None:
                            input_tokens = int(getattr(usage, "input_tokens", 0) or 0)
                            output_tokens = int(getattr(usage, "output_tokens", 0) or 0)
                            total_tokens = int(getattr(usage, "total_tokens", 0) or (input_tokens + output_tokens))

                elif etype == "error":
                    msg = getattr(event, "message", "OpenAI streaming error")
                    raise AIProviderError(str(msg), code="AI_STREAM_ERROR", status_code=502)

            yield ProviderTurnComplete(
                response_id=response_id,
                model=model_used,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                total_tokens=total_tokens,
                tool_calls=tool_calls,
            )

        except AIProviderError:
            raise
        except openai.RateLimitError as exc:
            logger.warning("OpenAI rate limit / quota error", extra={"model": self._model})
            raise AIRateLimitError("OpenAI rate limit or quota exceeded. Check billing or retry shortly.") from exc
        except openai.AuthenticationError as exc:
            logger.error("OpenAI authentication failed (key invalid)", extra={"model": self._model})
            raise AIProviderError(
                "OpenAI authentication failed. Verify OPENAI_API_KEY in backend/.env.",
                code="AI_AUTH_ERROR",
                status_code=502,
            ) from exc
        except openai.APITimeoutError as exc:
            logger.warning("OpenAI request timed out", extra={"model": self._model})
            raise AIProviderError(
                "AI provider timed out before completing the response. Please retry.",
                code="AI_TIMEOUT",
                status_code=504,
            ) from exc
        except openai.APIError as exc:
            err_code = getattr(exc, "code", None)
            logger.error(
                "OpenAI API error",
                extra={"model": self._model, "error_type": type(exc).__name__, "error_code": err_code},
            )
            if err_code in ("credit_balance_exhausted", "insufficient_quota"):
                raise AIRateLimitError(
                    "OpenAI API credit balance is exhausted. Add billing credits at platform.openai.com and retry."
                ) from exc
            raise AIProviderError(
                "AI provider returned an upstream error. Please try again.",
                code="AI_UPSTREAM_ERROR",
                status_code=502,
            ) from exc
