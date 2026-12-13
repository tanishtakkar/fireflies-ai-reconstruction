from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.i18n import localized_error_message
from app.core.logging import request_id_ctx

logger = logging.getLogger(__name__)


class AppError(Exception):
    """Base domain/application error mapped to a standardized JSON envelope."""

    def __init__(
        self,
        message: str,
        *,
        code: str = "APP_ERROR",
        status_code: int = 400,
        details: list[dict[str, Any]] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details or []


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource not found", details: list[dict[str, Any]] | None = None) -> None:
        super().__init__(message, code="NOT_FOUND", status_code=404, details=details)


class ConflictError(AppError):
    def __init__(self, message: str = "Resource conflict", details: list[dict[str, Any]] | None = None) -> None:
        super().__init__(message, code="CONFLICT", status_code=409, details=details)


class ValidationDomainError(AppError):
    def __init__(self, message: str = "Validation failed", details: list[dict[str, Any]] | None = None) -> None:
        super().__init__(message, code="VALIDATION_ERROR", status_code=422, details=details)


class PayloadTooLargeError(AppError):
    def __init__(self, message: str = "Payload exceeds maximum allowed size") -> None:
        super().__init__(message, code="PAYLOAD_TOO_LARGE", status_code=413)


class UnsupportedFormatError(AppError):
    def __init__(self, message: str = "Unsupported format or media type") -> None:
        super().__init__(message, code="UNSUPPORTED_FORMAT", status_code=415)


def build_error_envelope(
    *,
    code: str,
    message: str,
    details: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    return {
        "error": {
            "code": code,
            "message": message,
            "details": details or [],
            "request_id": request_id_ctx.get(),
        }
    }


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=build_error_envelope(
                code=exc.code,
                message=exc.message,
                details=exc.details,
            ),
            headers={"X-Request-ID": request_id_ctx.get()},
        )

    @app.exception_handler(RequestValidationError)
    def handle_validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
        details = [
            {
                "field": ".".join(str(loc) for loc in err.get("loc", ())),
                "issue": err.get("msg", "Invalid value"),
            }
            for err in exc.errors()
        ]
        msg = localized_error_message(
            "VALIDATION_ERROR",
            request.headers.get("accept-language"),
            "Request validation failed",
        )
        return JSONResponse(
            status_code=422,
            content=build_error_envelope(
                code="VALIDATION_ERROR",
                message=msg,
                details=details,
            ),
            headers={"X-Request-ID": request_id_ctx.get()},
        )

    @app.exception_handler(StarletteHTTPException)
    def handle_http_exception(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
        code_map = {
            400: "BAD_REQUEST",
            401: "UNAUTHORIZED",
            403: "FORBIDDEN",
            404: "NOT_FOUND",
            405: "METHOD_NOT_ALLOWED",
            409: "CONFLICT",
            413: "PAYLOAD_TOO_LARGE",
            415: "UNSUPPORTED_FORMAT",
            429: "RATE_LIMITED",
            503: "SERVICE_UNAVAILABLE",
        }
        headers = {"X-Request-ID": request_id_ctx.get()}
        if exc.headers:
            headers.update(exc.headers)
        return JSONResponse(
            status_code=exc.status_code,
            content=build_error_envelope(
                code=code_map.get(exc.status_code, "HTTP_ERROR"),
                message=str(exc.detail),
            ),
            headers=headers,
        )

    @app.exception_handler(Exception)
    def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled server exception", exc_info=exc)
        msg = localized_error_message(
            "INTERNAL_ERROR",
            request.headers.get("accept-language"),
            "An unexpected internal error occurred.",
        )
        return JSONResponse(
            status_code=500,
            content=build_error_envelope(
                code="INTERNAL_ERROR",
                message=msg,
            ),
            headers={"X-Request-ID": request_id_ctx.get()},
        )
