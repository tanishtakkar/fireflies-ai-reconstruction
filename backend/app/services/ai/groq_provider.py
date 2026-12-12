"""Groq Responses API async streaming provider (OpenAI SDK compatible)."""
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


def _parse_retry_after(exc: openai.APIStatusError) -> float | None:
    """Safely extract Retry-After header seconds from an upstream HTTP error response."""
    response = getattr(exc, "response", None)
    headers = getattr(response, "headers", None)
    if not headers:
        return None
    raw = headers.get("retry-after") or headers.get("Retry-After")
    if not raw:
        return None
    try:
        return max(0.0, float(raw))
    except (TypeError, ValueError):
        return None


def _extract_tool_call_from_item(item: Any) -> ProviderToolCall | None:
    """Normalize a Responses API function_call output item (object or dict)."""
    if item is None:
        return None
    item_type = item.get("type") if isinstance(item, dict) else getattr(item, "type", None)
    if item_type != "function_call":
        return None
    if isinstance(item, dict):
        call_id = item.get("call_id") or item.get("id") or ""
        name = item.get("name") or ""
        arguments = item.get("arguments") or "{}"
    else:
        call_id = getattr(item, "call_id", None) or getattr(item, "id", "") or ""
        name = getattr(item, "name", "") or ""
        arguments = getattr(item, "arguments", "{}") or "{}"
    if not name:
        return None
    return ProviderToolCall(
        call_id=str(call_id),
        name=str(name),
        arguments_json=str(arguments),
    )


class GroqResponsesProvider:
    """Streams conversational turns and function calls via the Groq Responses API.

    Uses the official OpenAI Python SDK configured with Groq's OpenAI-compatible base URL.
    Because Groq Responses API does not support stateful `previous_response_id` continuation,
    full bounded conversation history is passed explicitly in `input_items` on every turn.
    """

    def __init__(self, settings: Settings) -> None:
        self._api_key = settings.groq_api_key.strip()
        self._base_url = settings.groq_base_url.strip() or "https://api.groq.com/openai/v1"
        self._model = settings.groq_model.strip() or "openai/gpt-oss-120b"
        self._timeout = settings.openai_timeout_seconds
        self._client: AsyncOpenAI | None = None

    @property
    def provider_name(self) -> str:
        return "groq_responses"

    @property
    def is_configured(self) -> bool:
        return bool(self._api_key)

    @property
    def model_name(self) -> str:
        return self._model

    @property
    def base_url(self) -> str:
        return self._base_url

    def _get_client(self) -> AsyncOpenAI:
        if not self._api_key:
            raise AINotConfiguredError(
                "AskFred AI is not configured. Add GROQ_API_KEY to backend/.env and restart the backend."
            )
        if self._client is None:
            # max_retries=0 avoids burning free-tier rate-limit quota on blind retries;
            # Retry-After is surfaced cleanly to the user instead. API key is never logged.
            self._client = AsyncOpenAI(
                api_key=self._api_key,
                base_url=self._base_url,
                timeout=self._timeout,
                max_retries=0,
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
            seen_call_ids: set[str] = set()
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
                        yield ProviderTextDelta(delta=str(delta))

                elif etype == "response.output_item.done":
                    item = getattr(event, "item", None)
                    tc = _extract_tool_call_from_item(item)
                    if tc is not None and tc.call_id not in seen_call_ids:
                        seen_call_ids.add(tc.call_id)
                        tool_calls.append(tc)

                elif etype == "response.completed":
                    resp = getattr(event, "response", None)
                    if resp is not None:
                        response_id = getattr(resp, "id", None)
                        model_used = getattr(resp, "model", None) or self._model
                        usage = getattr(resp, "usage", None)
                        if usage is not None:
                            input_tokens = int(getattr(usage, "input_tokens", 0) or 0)
                            output_tokens = int(getattr(usage, "output_tokens", 0) or 0)
                            total_tokens = int(
                                getattr(usage, "total_tokens", 0) or (input_tokens + output_tokens)
                            )
                        # Fallback collection if Groq included function_call items in final output
                        output_list = getattr(resp, "output", None) or []
                        for out_item in output_list:
                            tc = _extract_tool_call_from_item(out_item)
                            if tc is not None and tc.call_id not in seen_call_ids:
                                seen_call_ids.add(tc.call_id)
                                tool_calls.append(tc)

                elif etype == "response.failed":
                    resp = getattr(event, "response", None)
                    err_obj = getattr(resp, "error", None) if resp is not None else None
                    err_msg = getattr(err_obj, "message", None) or "Groq response generation failed."
                    err_code = getattr(err_obj, "code", None) or "AI_STREAM_ERROR"
                    raise AIProviderError(str(err_msg), code=str(err_code), status_code=502)

                elif etype == "error":
                    msg = getattr(event, "message", None) or "Groq streaming error."
                    code = getattr(event, "code", None) or "AI_STREAM_ERROR"
                    if str(code) in ("rate_limit_exceeded", "insufficient_quota", "daily_limit_exceeded"):
                        raise AIRateLimitError(str(msg))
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
        except openai.AuthenticationError as exc:
            logger.error("Groq authentication failed (key invalid)", extra={"model": self._model})
            raise AIProviderError(
                "Groq authentication failed. Verify GROQ_API_KEY in backend/.env.",
                code="AI_AUTH_ERROR",
                status_code=502,
            ) from exc
        except openai.RateLimitError as exc:
            retry_after = _parse_retry_after(exc)
            raw_lower = str(exc).lower()
            if "daily" in raw_lower or "day" in raw_lower or "tpd" in raw_lower or "rpd" in raw_lower:
                base_msg = "Groq free-tier daily quota exceeded."
            elif "token" in raw_lower or "tpm" in raw_lower:
                base_msg = "Groq free-tier token rate limit exceeded."
            else:
                base_msg = "Groq free-tier rate limit exceeded."
            suffix = f" Retry after {int(round(retry_after))}s." if retry_after else " Please wait a moment and retry."
            logger.warning(
                "Groq rate limit exceeded",
                extra={"model": self._model, "retry_after_seconds": retry_after},
            )
            raise AIRateLimitError(f"{base_msg}{suffix}", retry_after_seconds=retry_after) from exc
        except openai.NotFoundError as exc:
            logger.error("Groq model unavailable", extra={"model": self._model})
            raise AIProviderError(
                f"Configured Groq model '{self._model}' is unavailable. Check GROQ_MODEL in backend/.env.",
                code="AI_MODEL_UNAVAILABLE",
                status_code=502,
            ) from exc
        except openai.APITimeoutError as exc:
            logger.warning("Groq request timed out", extra={"model": self._model})
            raise AIProviderError(
                "Groq AI provider timed out before completing the response. Please retry.",
                code="AI_TIMEOUT",
                status_code=504,
            ) from exc
        except (openai.APIConnectionError, openai.InternalServerError) as exc:
            logger.warning(
                "Groq provider unavailable",
                extra={"model": self._model, "error_type": type(exc).__name__},
            )
            raise AIProviderError(
                "Groq AI service is temporarily unavailable. Please try again shortly.",
                code="AI_PROVIDER_UNAVAILABLE",
                status_code=503,
            ) from exc
        except openai.BadRequestError as exc:
            raw_lower = str(exc).lower()
            logger.warning(
                "Groq rejected request",
                extra={"model": self._model, "error_type": type(exc).__name__},
            )
            if "token" in raw_lower or "context" in raw_lower or "too large" in raw_lower:
                raise AIProviderError(
                    "Conversation exceeded the model's token budget. Start a New Chat or shorten your prompt.",
                    code="AI_TOKEN_BUDGET_EXCEEDED",
                    status_code=400,
                ) from exc
            raise AIProviderError(
                "Groq could not process this request. Please try rephrasing your message.",
                code="AI_REQUEST_ERROR",
                status_code=400,
            ) from exc
        except openai.APIError as exc:
            err_code = getattr(exc, "code", None)
            logger.error(
                "Groq API error",
                extra={"model": self._model, "error_type": type(exc).__name__, "error_code": err_code},
            )
            if err_code in ("rate_limit_exceeded", "insufficient_quota", "credit_balance_exhausted"):
                raise AIRateLimitError(
                    "Groq free-tier rate limit or quota exceeded. Please wait and retry."
                ) from exc
            raise AIProviderError(
                "Groq AI provider returned an upstream error. Please try again.",
                code="AI_UPSTREAM_ERROR",
                status_code=502,
            ) from exc
