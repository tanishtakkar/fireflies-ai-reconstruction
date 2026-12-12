from functools import lru_cache
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "Fireflies.ai Reconstruction API"
    app_version: str = "0.1.0"
    app_env: str = "development"
    log_level: str = "INFO"

    database_url: str = "sqlite:///./data/fireflies.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3005,http://127.0.0.1:3005"

    max_transcript_upload_bytes: int = 5 * 1024 * 1024  # 5 MB
    max_media_upload_bytes: int = 50 * 1024 * 1024      # 50 MB
    media_storage_dir: str = "./data/media"

    # AskFred Conversational AI (Backend-only — NEVER expose keys in frontend)
    ai_provider: str = "groq"

    # Groq Responses API (Free-tier open-weight GPT-OSS-120B)
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "openai/gpt-oss-120b"

    # OpenAI Responses API (Optional alternative provider)
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    openai_timeout_seconds: float = 45.0
    openai_max_output_tokens: int = 1200
    openai_max_history_messages: int = 20
    openai_max_tool_iterations: int = 5
    chat_rate_limit_per_minute: int = 30

    # Authentication, Session, CSRF, & Abuse Controls
    auth_mode: str = "demo"  # "demo" | "production"
    session_cookie_name: str = "ff_session"
    csrf_cookie_name: str = "ff_csrf"
    session_ttl_seconds: int = 86400        # 24 hours
    session_idle_timeout_seconds: int = 14400  # 4 hours
    cookie_secure: bool = False             # Set True in HTTPS production
    auth_rate_limit_per_minute: int = 30
    demo_request_rate_limit_per_minute: int = 15
    default_workspace_id: str = "demo-workspace"

    @field_validator("auth_mode")
    @classmethod
    def normalize_auth_mode(cls, v: str) -> str:
        normalized = v.strip().lower()
        return normalized if normalized in ("demo", "production") else "demo"

    @field_validator("ai_provider")
    @classmethod
    def normalize_ai_provider(cls, v: str) -> str:
        normalized = v.strip().lower()
        return normalized if normalized in ("groq", "openai") else "groq"

    @property
    def ai_configured(self) -> bool:
        if self.ai_provider == "openai":
            return bool(self.openai_api_key.strip())
        return bool(self.groq_api_key.strip())

    @field_validator("log_level")
    @classmethod
    def normalize_log_level(cls, v: str) -> str:
        return v.upper().strip()

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def sqlite_file_path(self) -> Path | None:
        prefix = "sqlite:///"
        if not self.database_url.startswith(prefix):
            return None
        raw = self.database_url[len(prefix):]
        if raw in ("", ":memory:") or raw.startswith("file::memory:"):
            return None
        return Path(raw)


@lru_cache
def get_settings() -> Settings:
    return Settings()
