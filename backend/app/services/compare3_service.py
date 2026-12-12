"""Services for COMPARE3: Persistent Channels, AI Skills Preview, Voice Agent Chat, Email Assistant Chat."""
from __future__ import annotations

import json
import re
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.models.dashboard_ext import Channel, DemoRequest, MeetingChannel, VoiceAgent
from app.models.meeting import Meeting, utc_now
from app.models.summary import Summary
from app.models.transcript import TranscriptSegment
from app.schemas.compare3 import (
    AISkillPreviewMeetingOut,
    AISkillPreviewResponse,
    ChannelCreate,
    ChannelListOut,
    ChannelOut,
    ChannelUpdate,
    DemoRequestCreate,
    DemoRequestOut,
    EmailAssistantChatRequest,
    EmailAssistantChatResponse,
    VoiceAgentChatRequest,
    VoiceAgentChatResponse,
    VoiceAgentDraftOut,
)
from app.services.ai.provider import (
    AINotConfiguredError,
    AIProvider,
    AIProviderError,
    AIRateLimitError,
    ProviderTextDelta,
)

CHANNEL_NAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9 _\-]{0,79}$")
WORK_EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


def _slugify_channel(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.strip().lower()).strip("-")
    return slug[:90] or "channel"


def _validate_channel_name(raw: str) -> str:
    cleaned = re.sub(r"\s+", " ", raw.strip())
    if not cleaned:
        raise ValidationDomainError("Channel name is required.")
    if len(cleaned) < 2:
        raise ValidationDomainError("Channel name must be at least 2 characters.")
    if not CHANNEL_NAME_RE.match(cleaned):
        raise ValidationDomainError(
            "Channel name may only contain letters, numbers, spaces, hyphens, and underscores."
        )
    return cleaned


class ChannelService:
    """CRUD and meeting membership service for persistent SQLite channels."""

    def _serialize(self, db: Session, ch: Channel) -> ChannelOut:
        member_ids = list(
            db.scalars(
                select(MeetingChannel.meeting_id).where(MeetingChannel.channel_id == ch.id)
            ).all()
        )
        return ChannelOut(
            id=ch.id,
            name=ch.name,
            slug=ch.slug,
            is_private=ch.is_private,
            is_seed=ch.is_seed,
            meeting_count=len(member_ids),
            meeting_ids=member_ids,
            created_at=ch.created_at,
            updated_at=ch.updated_at,
        )

    def list_channels(self, db: Session, q: str | None = None) -> ChannelListOut:
        stmt = select(Channel).order_by(Channel.created_at.asc())
        if q and q.strip():
            stmt = stmt.where(Channel.name.ilike(f"%{q.strip()}%"))
        rows = list(db.scalars(stmt).all())
        items = [self._serialize(db, ch) for ch in rows]
        return ChannelListOut(items=items, total=len(items))

    def get_channel(self, db: Session, channel_id: str) -> ChannelOut:
        ch = db.get(Channel, channel_id)
        if ch is None:
            raise NotFoundError(f"Channel '{channel_id}' not found.")
        return self._serialize(db, ch)

    def create_channel(self, db: Session, payload: ChannelCreate) -> ChannelOut:
        cleaned = _validate_channel_name(payload.name)
        slug = _slugify_channel(cleaned)
        existing = db.scalar(
            select(Channel).where(
                (func.lower(Channel.name) == cleaned.lower()) | (Channel.slug == slug)
            )
        )
        if existing is not None:
            raise ConflictError(f"A channel named '{existing.name}' already exists.")

        ch = Channel(
            name=cleaned,
            slug=slug,
            is_private=payload.is_private,
            is_seed=False,
        )
        db.add(ch)
        db.commit()
        db.refresh(ch)
        return self._serialize(db, ch)

    def update_channel(self, db: Session, channel_id: str, payload: ChannelUpdate) -> ChannelOut:
        ch = db.get(Channel, channel_id)
        if ch is None:
            raise NotFoundError(f"Channel '{channel_id}' not found.")

        if payload.name is not None:
            cleaned = _validate_channel_name(payload.name)
            slug = _slugify_channel(cleaned)
            dup = db.scalar(
                select(Channel).where(
                    Channel.id != channel_id,
                    (func.lower(Channel.name) == cleaned.lower()) | (Channel.slug == slug),
                )
            )
            if dup is not None:
                raise ConflictError(f"A channel named '{dup.name}' already exists.")
            ch.name = cleaned
            ch.slug = slug

        if payload.is_private is not None:
            ch.is_private = payload.is_private

        ch.updated_at = utc_now()
        db.commit()
        db.refresh(ch)
        return self._serialize(db, ch)

    def delete_channel(self, db: Session, channel_id: str) -> None:
        ch = db.get(Channel, channel_id)
        if ch is None:
            raise NotFoundError(f"Channel '{channel_id}' not found.")
        # Deleting the channel only cascades to meeting_channels join rows, never meetings.
        db.delete(ch)
        db.commit()

    def add_meeting(self, db: Session, channel_id: str, meeting_id: str) -> ChannelOut:
        ch = db.get(Channel, channel_id)
        if ch is None:
            raise NotFoundError(f"Channel '{channel_id}' not found.")
        meeting = db.get(Meeting, meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        exists = db.get(MeetingChannel, (meeting_id, channel_id))
        if exists is None:
            db.add(MeetingChannel(meeting_id=meeting_id, channel_id=channel_id))
            ch.updated_at = utc_now()
            db.commit()
            db.refresh(ch)
        return self._serialize(db, ch)

    def remove_meeting(self, db: Session, channel_id: str, meeting_id: str) -> ChannelOut:
        ch = db.get(Channel, channel_id)
        if ch is None:
            raise NotFoundError(f"Channel '{channel_id}' not found.")
        link = db.get(MeetingChannel, (meeting_id, channel_id))
        if link is not None:
            db.delete(link)
            ch.updated_at = utc_now()
            db.commit()
            db.refresh(ch)
        return self._serialize(db, ch)


async def _collect_provider_text(
    provider: AIProvider,
    instructions: str,
    input_items: list[dict[str, Any]],
    max_output_tokens: int = 1200,
) -> str:
    """Collect full text from the configured AIProvider without tool calling."""
    chunks: list[str] = []
    async for event in provider.stream_turn(
        instructions=instructions,
        input_items=input_items,
        tools=[],
        max_output_tokens=max_output_tokens,
    ):
        if isinstance(event, ProviderTextDelta):
            chunks.append(event.delta)
    return "".join(chunks).strip()


def _extract_json_block(text: str) -> dict[str, Any] | None:
    """Extract a JSON object from ```json ... ``` fenced block if present."""
    match = re.search(r"```json\s*(\{[\s\S]*?\})\s*```", text)
    if not match:
        return None
    try:
        parsed = json.loads(match.group(1))
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def _strip_json_block(text: str) -> str:
    return re.sub(r"```json\s*\{[\s\S]*?\}\s*```", "", text).strip()


class Compare3AIService:
    """Real Groq/OpenAI-backed helpers for AI Skills Preview, Voice Agent Builder, and Email Assistant."""

    async def preview_skill(
        self,
        db: Session,
        provider: AIProvider,
        prompt: str,
        meeting_ids: list[str],
    ) -> AISkillPreviewResponse:
        unique_ids = list(dict.fromkeys(meeting_ids))[:5]
        meetings = list(db.scalars(select(Meeting).where(Meeting.id.in_(unique_ids))).all())
        by_id = {m.id: m for m in meetings}
        ordered_meetings = [by_id[mid] for mid in unique_ids if mid in by_id]
        if not ordered_meetings:
            raise NotFoundError("None of the selected meetings were found.")

        keywords = [
            w.lower()
            for w in re.findall(r"[A-Za-z0-9]{4,}", prompt)
            if w.lower() not in {"create", "skill", "that", "from", "with", "this", "notes", "meeting", "meetings"}
        ]

        results: list[AISkillPreviewMeetingOut] = []
        provider_error_notice: str | None = None
        used_ai = False

        for m in ordered_meetings:
            segments = list(
                db.scalars(
                    select(TranscriptSegment)
                    .where(TranscriptSegment.meeting_id == m.id)
                    .order_by(TranscriptSegment.start_ms.asc())
                    .limit(40)
                ).all()
            )
            summary = db.scalar(select(Summary).where(Summary.meeting_id == m.id))

            if not segments and (not summary or not summary.overview.strip()):
                results.append(
                    AISkillPreviewMeetingOut(
                        meeting_id=m.id,
                        meeting_title=m.title,
                        has_transcript=False,
                        notes=["No transcript segments or summary exist for this meeting yet."],
                    )
                )
                continue

            # Try real AI provider first when configured
            notes: list[str] = []
            if provider.is_configured and provider_error_notice is None:
                transcript_excerpt = "\n".join(
                    f"- {s.speaker_label}: {s.text}" for s in segments[:25]
                )
                overview_text = summary.overview if summary and summary.overview else ""
                instructions = (
                    "You are an AI Skill preview engine for Fireflies. "
                    "Extract 2 to 4 concise, grounded bullet notes from the provided meeting transcript ONLY. "
                    "Never invent facts not present in the transcript. Return plain bullet lines starting with '- '."
                )
                user_msg = (
                    f"Skill Instructions: {prompt.strip()}\n\n"
                    f"Meeting Title: {m.title}\n"
                    f"Overview: {overview_text[:500]}\n"
                    f"Transcript Excerpt:\n{transcript_excerpt[:3500]}"
                )
                try:
                    raw = await _collect_provider_text(
                        provider,
                        instructions=instructions,
                        input_items=[{"role": "user", "content": user_msg}],
                        max_output_tokens=450,
                    )
                    ai_lines = [
                        line.lstrip("-•* ").strip()
                        for line in raw.splitlines()
                        if line.strip() and not line.strip().startswith("#")
                    ]
                    if ai_lines:
                        notes = ai_lines[:5]
                        used_ai = True
                except (AIRateLimitError, AIProviderError, AINotConfiguredError) as exc:
                    provider_error_notice = (
                        f"AI provider unavailable ({exc.code}); showing deterministic local transcript extraction."
                    )

            if not notes:
                # Deterministic grounded fallback from actual persisted transcript segments
                scored: list[str] = []
                for s in segments:
                    lower = s.text.lower()
                    if any(kw in lower for kw in keywords):
                        scored.append(f"{s.speaker_label}: {s.text}")
                if not scored:
                    scored = [f"{s.speaker_label}: {s.text}" for s in segments[:3]]
                notes = scored[:4]

            results.append(
                AISkillPreviewMeetingOut(
                    meeting_id=m.id,
                    meeting_title=m.title,
                    has_transcript=len(segments) > 0,
                    notes=notes,
                )
            )

        provider_name = getattr(provider, "provider_name", "groq_responses")
        return AISkillPreviewResponse(
            generator=provider_name if used_ai else "local-extractive-demo",
            model=provider.model_name if used_ai else None,
            ai_generated=used_ai,
            notice=provider_error_notice
            or (
                None
                if used_ai
                else "AI provider is not configured; showing deterministic local extraction from persisted transcripts."
            ),
            results=results,
            generated_at=utc_now(),
        )

    async def voice_agent_chat(
        self,
        db: Session,
        provider: AIProvider,
        payload: VoiceAgentChatRequest,
    ) -> VoiceAgentChatResponse:
        if not provider.is_configured:
            raise AINotConfiguredError(
                "Voice Agent conversational builder requires a configured AI provider (GROQ_API_KEY or OPENAI_API_KEY)."
            )

        existing_context = ""
        if payload.existing_agent_id:
            agent = db.get(VoiceAgent, payload.existing_agent_id)
            if agent is not None:
                existing_context = (
                    f"\nYou are revising an existing Voice Agent:\n"
                    f"- Name: {agent.name}\n"
                    f"- Voice Profile: {agent.voice_profile}\n"
                    f"- Language: {agent.language}\n"
                    f"- Greeting: {agent.greeting}\n"
                    f"- Instructions: {agent.instructions}\n"
                )

        instructions = (
            "You are Fred, Fireflies' conversational Voice Agent builder. "
            "Help the user design a voice agent by understanding purpose, target audience, language, "
            "speaking style, opening greeting, key questions, information to collect, boundaries, and desired outcome. "
            "Be concise, natural, and helpful. Never claim real PSTN telephony or live phone dialing exists. "
            "If the user's request is vague (e.g. 'hi' or only 1-2 words), ask 1-2 concise follow-up questions first "
            "and DO NOT emit a JSON draft yet. "
            "Once you have enough detail to propose or update a concrete agent configuration, include a fenced ```json``` "
            "block at the very end with keys: name, description, template_type (one of: screening, support, sales, scheduler, faq, custom), "
            "voice_profile (one of: Nova (Neutral), Atlas (Executive), Sage (Warm)), language (e.g. English (US)), "
            "greeting, and instructions. Keep the conversational text outside the JSON block clear and concise."
            + existing_context
        )

        input_items = [{"role": m.role, "content": m.content} for m in payload.messages[-16:]]
        raw = await _collect_provider_text(
            provider,
            instructions=instructions,
            input_items=input_items,
            max_output_tokens=900,
        )

        draft_dict = _extract_json_block(raw)
        draft_agent: VoiceAgentDraftOut | None = None
        if draft_dict:
            try:
                draft_agent = VoiceAgentDraftOut.model_validate(draft_dict)
            except Exception:
                draft_agent = None

        reply_text = _strip_json_block(raw) or "I've prepared a voice agent draft below for your review."
        return VoiceAgentChatResponse(
            reply=reply_text,
            provider=getattr(provider, "provider_name", "groq_responses"),
            model=provider.model_name,
            draft_agent=draft_agent,
        )

    async def email_assistant_chat(
        self,
        db: Session,
        provider: AIProvider,
        payload: EmailAssistantChatRequest,
    ) -> EmailAssistantChatResponse:
        if not provider.is_configured:
            raise AINotConfiguredError(
                "Email Assistant AI requires a configured AI provider (GROQ_API_KEY or OPENAI_API_KEY)."
            )

        meeting_block = ""
        source_meeting_title: str | None = None
        if payload.meeting_id:
            meeting = db.get(Meeting, payload.meeting_id)
            if meeting is not None:
                source_meeting_title = meeting.title
                summary = db.scalar(select(Summary).where(Summary.meeting_id == meeting.id))
                segments = list(
                    db.scalars(
                        select(TranscriptSegment)
                        .where(TranscriptSegment.meeting_id == meeting.id)
                        .order_by(TranscriptSegment.start_ms.asc())
                        .limit(15)
                    ).all()
                )
                excerpt = "\n".join(f"- {s.speaker_label}: {s.text}" for s in segments)
                meeting_block = (
                    f"\nSelected Persisted Meeting: {meeting.title}\n"
                    f"Overview: {summary.overview if summary else 'N/A'}\n"
                    f"Transcript Excerpt:\n{excerpt[:2000]}\n"
                )

        synthetic_block = ""
        if payload.synthetic_emails:
            lines = [
                f"- From: {e.sender} | Subject: {e.subject} | Label: {e.label} | Snippet: {e.snippet}"
                for e in payload.synthetic_emails
            ]
            synthetic_block = (
                "\nClearly Labeled Synthetic Demo Inbox Messages (NOT real Gmail):\n"
                + "\n".join(lines)
            )

        instructions = (
            f"You are Fireflies Email Assistant. Preferred tone: {payload.tone}. "
            "Help draft replies, summarize demo emails, identify follow-up actions, or draft meeting follow-ups "
            "from the provided persisted meeting context. "
            "Be honest that this workspace does not connect to live Gmail OAuth and never sends external emails."
            + meeting_block
            + synthetic_block
        )

        reply = await _collect_provider_text(
            provider,
            instructions=instructions,
            input_items=[{"role": "user", "content": payload.prompt.strip()}],
            max_output_tokens=900,
        )

        return EmailAssistantChatResponse(
            reply=reply or "No response generated.",
            provider=getattr(provider, "provider_name", "groq_responses"),
            model=provider.model_name,
            source_meeting_title=source_meeting_title,
        )


class DemoRequestService:
    """Privacy-aware local SQLite persistence for Request Demo form submissions."""

    def create_or_get(self, db: Session, payload: DemoRequestCreate) -> DemoRequestOut:
        normalized = payload.email.strip().lower()
        if not WORK_EMAIL_RE.match(normalized):
            raise ValidationDomainError("Please enter a valid work email address.")

        existing = db.scalar(select(DemoRequest).where(DemoRequest.email == normalized))
        if existing is not None:
            return DemoRequestOut(
                id=existing.id,
                email=existing.email,
                source=existing.source,
                already_recorded=True,
                message=(
                    "This email was already recorded in the local demonstration database. "
                    "No external sales email or calendar booking was sent."
                ),
                created_at=existing.created_at,
            )

        row = DemoRequest(email=normalized, source=(payload.source or "landing_modal")[:64])
        db.add(row)
        db.commit()
        db.refresh(row)
        return DemoRequestOut(
            id=row.id,
            email=row.email,
            source=row.source,
            already_recorded=False,
            message=(
                "Demo request recorded in the local demonstration SQLite database. "
                "No external sales email or calendar booking was sent."
            ),
            created_at=row.created_at,
        )
