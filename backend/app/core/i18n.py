"""Backend internationalization utilities for Accept-Language resolution and localized error messages."""
from __future__ import annotations

SUPPORTED_LOCALES: tuple[str, ...] = ("en", "es", "de", "fr", "pt-BR")
DEFAULT_LOCALE = "en"

LOCALE_LANGUAGE_NAMES: dict[str, str] = {
    "en": "English",
    "es": "Spanish (Español)",
    "de": "German (Deutsch)",
    "fr": "French (Français)",
    "pt-BR": "Brazilian Portuguese (Português do Brasil)",
    "pt": "Brazilian Portuguese (Português do Brasil)",
}

ERROR_MESSAGES: dict[str, dict[str, str]] = {
    "en": {
        "VALIDATION_ERROR": "Request validation failed.",
        "NOT_FOUND": "Resource not found.",
        "UNAUTHORIZED": "Authentication required.",
        "FORBIDDEN": "You do not have permission to perform this action.",
        "CONFLICT": "Resource conflict.",
        "RATE_LIMITED": "Too many requests. Please wait a moment and try again.",
        "SERVICE_UNAVAILABLE": "Service temporarily unavailable.",
        "INTERNAL_ERROR": "An unexpected internal error occurred.",
    },
    "es": {
        "VALIDATION_ERROR": "Error de validación en la solicitud.",
        "NOT_FOUND": "Recurso no encontrado.",
        "UNAUTHORIZED": "Se requiere autenticación.",
        "FORBIDDEN": "No tienes permiso para realizar esta acción.",
        "CONFLICT": "Conflicto de recursos.",
        "RATE_LIMITED": "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
        "SERVICE_UNAVAILABLE": "Servicio temporalmente no disponible.",
        "INTERNAL_ERROR": "Ocurrió un error interno inesperado.",
    },
    "de": {
        "VALIDATION_ERROR": "Anfragevalidierung fehlgeschlagen.",
        "NOT_FOUND": "Ressource nicht gefunden.",
        "UNAUTHORIZED": "Authentifizierung erforderlich.",
        "FORBIDDEN": "Sie haben keine Berechtigung für diese Aktion.",
        "CONFLICT": "Ressourcenkonflikt.",
        "RATE_LIMITED": "Zu viele Anfragen. Bitte warten Sie einen Moment.",
        "SERVICE_UNAVAILABLE": "Dienst vorübergehend nicht verfügbar.",
        "INTERNAL_ERROR": "Ein unerwarteter interner Fehler ist aufgetreten.",
    },
    "fr": {
        "VALIDATION_ERROR": "Échec de la validation de la requête.",
        "NOT_FOUND": "Ressource introuvable.",
        "UNAUTHORIZED": "Authentification requise.",
        "FORBIDDEN": "Vous n'avez pas l'autorisation d'effectuer cette action.",
        "CONFLICT": "Conflit de ressource.",
        "RATE_LIMITED": "Trop de requêtes. Veuillez patienter un instant.",
        "SERVICE_UNAVAILABLE": "Service temporairement indisponible.",
        "INTERNAL_ERROR": "Une erreur interne inattendue s'est produite.",
    },
    "pt-BR": {
        "VALIDATION_ERROR": "Falha na validação da solicitação.",
        "NOT_FOUND": "Recurso não encontrado.",
        "UNAUTHORIZED": "Autenticação necessária.",
        "FORBIDDEN": "Você não tem permissão para realizar esta ação.",
        "CONFLICT": "Conflito de recurso.",
        "RATE_LIMITED": "Muitas solicitações. Aguarde um momento e tente novamente.",
        "SERVICE_UNAVAILABLE": "Serviço temporariamente indisponível.",
        "INTERNAL_ERROR": "Ocorreu um erro interno inesperado.",
    },
}


def resolve_locale(accept_language: str | None) -> str:
    """Resolve an `Accept-Language` header or explicit tag to a supported locale code."""
    if not accept_language:
        return DEFAULT_LOCALE
    for raw_part in accept_language.split(","):
        tag = raw_part.split(";")[0].strip().replace("_", "-")
        if not tag:
            continue
        for supported in SUPPORTED_LOCALES:
            if tag.lower() == supported.lower():
                return supported
        base = tag.split("-")[0].lower()
        if base == "pt":
            return "pt-BR"
        for supported in SUPPORTED_LOCALES:
            if base == supported.lower():
                return supported
    return DEFAULT_LOCALE


def localized_error_message(code: str, accept_language: str | None, fallback: str) -> str:
    """Return a localized default error message for a standard error code."""
    locale = resolve_locale(accept_language)
    return ERROR_MESSAGES.get(locale, ERROR_MESSAGES[DEFAULT_LOCALE]).get(code, fallback)


def build_locale_ai_instruction(locale: str | None) -> str | None:
    """Return an additive language instruction for AskFred without weakening security rules."""
    resolved = resolve_locale(locale)
    if resolved == DEFAULT_LOCALE:
        return None
    lang_name = LOCALE_LANGUAGE_NAMES.get(resolved, "English")
    return (
        f"USER INTERFACE LANGUAGE: {lang_name} ({resolved}).\n"
        f"Respond naturally in {lang_name} unless the user explicitly asks to switch languages. "
        "Preserve product brand names (Fireflies.ai, AskFred, Fred), technical terms (API, SQLite, URL, AI), "
        "and NEVER overwrite or alter original stored meeting transcript text."
    )
