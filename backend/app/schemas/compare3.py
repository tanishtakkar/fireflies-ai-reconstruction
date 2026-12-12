"""Pydantic v2 schemas for COMPARE3 endpoints: Channels, AI Skill Preview, Voice Agent Chat, Email Assistant Chat."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


# --- Channels ---
class ChannelCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    is_private: bool = False


class ChannelUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    is_private: bool | None = None


class ChannelOut(BaseModel):
    id: str
    name: str
    slug: str
    is_private: bool
    is_seed: bool
    meeting_count: int = 0
    meeting_ids: list[str] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class ChannelListOut(BaseModel):
    items: list[ChannelOut]
    total: int


# --- AI Skills Preview ---
class AISkillPreviewRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=4000)
    meeting_ids: list[str] = Field(min_length=1, max_length=5)


class AISkillPreviewMeetingOut(BaseModel):
    meeting_id: str
    meeting_title: str
    has_transcript: bool
    notes: list[str] = Field(default_factory=list)


class AISkillPreviewResponse(BaseModel):
    generator: str
    model: str | None = None
    ai_generated: bool
    notice: str | None = None
    results: list[AISkillPreviewMeetingOut]
    generated_at: datetime


# --- Voice Agent Conversational Builder ---
class VoiceAgentChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class VoiceAgentChatRequest(BaseModel):
    messages: list[VoiceAgentChatMessage] = Field(min_length=1, max_length=30)
    existing_agent_id: str | None = Field(default=None, max_length=64)


class VoiceAgentDraftOut(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    description: str = Field(default="", max_length=600)
    template_type: str = Field(default="custom", max_length=80)
    voice_profile: str = Field(default="Nova (Neutral)", max_length=64)
    language: str = Field(default="English (US)", max_length=64)
    greeting: str = Field(min_length=2, max_length=1000)
    instructions: str = Field(min_length=5, max_length=4000)


class VoiceAgentChatResponse(BaseModel):
    reply: str
    provider: str
    model: str
    draft_agent: VoiceAgentDraftOut | None = None


# --- Email Assistant Conversational AI ---
class SyntheticEmailItem(BaseModel):
    sender: str = Field(max_length=160)
    subject: str = Field(max_length=240)
    snippet: str = Field(max_length=800)
    label: str = Field(default="General", max_length=64)


class EmailAssistantChatRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    tone: str = Field(default="Professional & concise", max_length=80)
    meeting_id: str | None = Field(default=None, max_length=64)
    synthetic_emails: list[SyntheticEmailItem] = Field(default_factory=list, max_length=10)


class EmailAssistantChatResponse(BaseModel):
    reply: str
    provider: str
    model: str
    source_meeting_title: str | None = None


# --- Local Demo Requests ---
class DemoRequestCreate(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    source: str = Field(default="landing_modal", max_length=64)


class DemoRequestOut(BaseModel):
    id: str
    email: str
    source: str
    already_recorded: bool
    message: str
    created_at: datetime
