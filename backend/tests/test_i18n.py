from __future__ import annotations

from app.core.i18n import (
    DEFAULT_LOCALE,
    build_locale_ai_instruction,
    localized_error_message,
    resolve_locale,
)


def test_resolve_locale_negotiation_and_fallback() -> None:
    assert resolve_locale(None) == DEFAULT_LOCALE
    assert resolve_locale("") == DEFAULT_LOCALE
    assert resolve_locale("es-MX,es;q=0.9,en;q=0.8") == "es"
    assert resolve_locale("de-DE") == "de"
    assert resolve_locale("fr-CA,fr;q=0.8") == "fr"
    assert resolve_locale("pt-BR") == "pt-BR"
    assert resolve_locale("pt") == "pt-BR"
    assert resolve_locale("xx-UNKNOWN") == DEFAULT_LOCALE


def test_localized_error_messages_keep_fallback_safe() -> None:
    assert "validación" in localized_error_message("VALIDATION_ERROR", "es", "fallback").lower()
    assert "validierung" in localized_error_message("VALIDATION_ERROR", "de", "fallback").lower()
    assert "validation" in localized_error_message("VALIDATION_ERROR", "fr", "fallback").lower()
    assert "validação" in localized_error_message("VALIDATION_ERROR", "pt-BR", "fallback").lower()
    assert localized_error_message("UNKNOWN_CODE", "es", "custom fallback") == "custom fallback"


def test_build_locale_ai_instruction() -> None:
    assert build_locale_ai_instruction("en") is None
    es_instr = build_locale_ai_instruction("es")
    assert es_instr is not None
    assert "Spanish" in es_instr
    assert "NEVER overwrite" in es_instr


def test_validation_error_endpoint_respects_accept_language(test_client) -> None:
    res = test_client.post(
        "/api/v1/meetings",
        json={"title": ""},
        headers={"Accept-Language": "es-ES"},
    )
    assert res.status_code == 422
    body = res.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert "validación" in body["error"]["message"].lower()
