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

    # AskFred Conversational AI (OpenAI Responses API — Backend-only!)
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    openai_timeout_seconds: float = 45.0
    openai_max_output_tokens: int = 1200
    openai_max_history_messages: int = 20
    openai_max_tool_iterations: int = 5
    chat_rate_limit_per_minute: int = 30

    @property
    def ai_configured(self) -> bool:
        return bool(self.openai_api_key.strip())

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
