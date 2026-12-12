"""Pydantic schemas for the restricted public landing-page support chat widget."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class PublicSupportStatusOut(BaseModel):
    operational: bool
    provider: str
    model: str


class PublicSupportHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=2000)

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("History message cannot be empty.")
        return cleaned


class PublicSupportChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[PublicSupportHistoryItem] = Field(default_factory=list, max_length=16)
    locale: str | None = Field(default=None, max_length=16)

    @field_validator("message")
    @classmethod
    def strip_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        return cleaned
