"""Application services for Phase 7 dashboard features (AI Skills, Voice Agents, Scheduler, Team, Notifications, Briefs, Analytics)."""
from __future__ import annotations

import re
from collections import Counter
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.models.dashboard_ext import (
    AISkill,
    Notification,
    SchedulerLink,
    TeamMember,
    VoiceAgent,
)
from app.models.meeting import Meeting, MeetingParticipant, MeetingTopic
from app.models.summary import Summary
from app.models.task import ActionItem
from app.models.transcript import TranscriptSegment
from app.schemas.dashboard_ext import (
    AISkillCreate,
    AISkillListOut,
    AISkillOut,
    AISkillRunResult,
    AISkillUpdate,
    AnalyticsOverviewOut,
    BriefMeetingSummaryItem,
    BriefTaskItem,
    DailyBriefOut,
    MeetingPrepItem,
    MeetingPrepOut,
    NotificationListOut,
    NotificationOut,
    PlatformCountOut,
    SchedulerLinkCreate,
    SchedulerLinkListOut,
    SchedulerLinkOut,
    SchedulerLinkUpdate,
    SpeakerMetricOverviewOut,
    TeamMemberCreate,
    TeamMemberListOut,
    TeamMemberOut,
    TeamMemberUpdate,
    TopicCountOut,
    VoiceAgentCreate,
    VoiceAgentListOut,
    VoiceAgentOut,
    VoiceAgentUpdate,
)


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or "item"


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class AISkillService:
    def list_skills(
        self,
        db: Session,
        category: str | None = None,
        enabled_only: bool = False,
        q: str | None = None,
    ) -> AISkillListOut:
        stmt = select(AISkill).order_by(AISkill.is_enabled.desc(), AISkill.usage_count.desc(), AISkill.name.asc())
        if category and category.lower() != "all":
            stmt = stmt.where(AISkill.category == category)
        if enabled_only:
            stmt = stmt.where(AISkill.is_enabled.is_(True))
        rows = list(db.scalars(stmt).all())
        if q and q.strip():
            needle = q.strip().lower()
            rows = [
                r
                for r in rows
                if needle in r.name.lower() or needle in r.description.lower() or needle in r.category.lower()
            ]
        enabled_count = db.scalar(select(func.count(AISkill.id)).where(AISkill.is_enabled.is_(True))) or 0
        return AISkillListOut(
            items=[AISkillOut.model_validate(r) for r in rows],
            total=len(rows),
            enabled_count=int(enabled_count),
        )

    def create_skill(self, db: Session, payload: AISkillCreate) -> AISkillOut:
        base_slug = _slugify(payload.name)
        slug = base_slug
        suffix = 2
        while db.scalar(select(AISkill.id).where(AISkill.slug == slug)) is not None:
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        skill = AISkill(
            name=payload.name.strip(),
            slug=slug,
            category=payload.category.strip(),
            description=payload.description.strip(),
            prompt_template=payload.prompt_template.strip(),
            author="Workspace Member",
            usage_count=1,
            is_enabled=payload.is_enabled,
            is_custom=True,
            icon_color=payload.icon_color,
        )
        db.add(skill)
        db.commit()
        db.refresh(skill)
        return AISkillOut.model_validate(skill)

    def update_skill(self, db: Session, skill_id: str, payload: AISkillUpdate) -> AISkillOut:
        skill = db.get(AISkill, skill_id)
        if skill is None:
            raise NotFoundError(f"AI Skill '{skill_id}' not found.")
        if payload.name is not None:
            skill.name = payload.name.strip()
        if payload.category is not None:
            skill.category = payload.category.strip()
        if payload.description is not None:
            skill.description = payload.description.strip()
        if payload.prompt_template is not None:
            skill.prompt_template = payload.prompt_template.strip()
        if payload.icon_color is not None:
            skill.icon_color = payload.icon_color
        if payload.is_enabled is not None:
            skill.is_enabled = payload.is_enabled
        db.commit()
        db.refresh(skill)
        return AISkillOut.model_validate(skill)

    def delete_skill(self, db: Session, skill_id: str) -> None:
        skill = db.get(AISkill, skill_id)
        if skill is None:
            raise NotFoundError(f"AI Skill '{skill_id}' not found.")
        db.delete(skill)
        db.commit()

    def run_skill(self, db: Session, skill_id: str, meeting_id: str) -> AISkillRunResult:
        skill = db.get(AISkill, skill_id)
        if skill is None:
            raise NotFoundError(f"AI Skill '{skill_id}' not found.")
        meeting = db.get(Meeting, meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        segments = list(
            db.scalars(
                select(TranscriptSegment)
                .where(TranscriptSegment.meeting_id == meeting_id)
                .order_by(TranscriptSegment.sequence_index.asc())
            ).all()
        )

        # Deterministic keyword-grounded extraction from persisted transcript segments
        skill_keywords = [
            w for w in re.findall(r"[a-z]{4,}", f"{skill.name} {skill.description} {skill.prompt_template}".lower())
            if w not in {"with", "that", "from", "this", "your", "into", "their", "about", "could", "would", "should"}
        ]
        scored: list[tuple[int, TranscriptSegment]] = []
        for seg in segments:
            text_low = seg.text.lower()
            score = sum(1 for kw in set(skill_keywords) if kw in text_low)
            scored.append((score, seg))
        scored.sort(key=lambda pair: (-pair[0], pair[1].sequence_index))
        picked = [seg for score, seg in scored if score > 0][:4] or segments[:3]

        highlights = [
            f"{seg.speaker_label}: {seg.text}" for seg in picked
        ] or ["No transcript segments found for this meeting yet."]

        skill.usage_count += 1
        db.commit()

        return AISkillRunResult(
            skill_id=skill.id,
            skill_name=skill.name,
            meeting_id=meeting.id,
            meeting_title=meeting.title,
            generator="local-extractive-demo",
            highlights=highlights,
            generated_at=_utc_now(),
        )


class VoiceAgentService:
    def list_agents(self, db: Session, scope: str | None = None) -> VoiceAgentListOut:
        stmt = select(VoiceAgent).order_by(VoiceAgent.created_at.desc())
        if scope in ("my", "team"):
            stmt = stmt.where(VoiceAgent.scope == scope)
        rows = list(db.scalars(stmt).all())
        return VoiceAgentListOut(items=[VoiceAgentOut.model_validate(r) for r in rows], total=len(rows))

    def create_agent(self, db: Session, payload: VoiceAgentCreate) -> VoiceAgentOut:
        agent = VoiceAgent(
            name=payload.name.strip(),
            scope=payload.scope,
            template_type=payload.template_type.strip(),
            instructions=payload.instructions.strip(),
            greeting=payload.greeting.strip(),
            voice_profile=payload.voice_profile.strip(),
            language=payload.language.strip(),
            is_active=payload.is_active,
        )
        db.add(agent)
        db.commit()
        db.refresh(agent)
        return VoiceAgentOut.model_validate(agent)

    def update_agent(self, db: Session, agent_id: str, payload: VoiceAgentUpdate) -> VoiceAgentOut:
        agent = db.get(VoiceAgent, agent_id)
        if agent is None:
            raise NotFoundError(f"Voice Agent '{agent_id}' not found.")
        if payload.name is not None:
            agent.name = payload.name.strip()
        if payload.scope is not None:
            agent.scope = payload.scope
        if payload.template_type is not None:
            agent.template_type = payload.template_type.strip()
        if payload.instructions is not None:
            agent.instructions = payload.instructions.strip()
        if payload.greeting is not None:
            agent.greeting = payload.greeting.strip()
        if payload.voice_profile is not None:
            agent.voice_profile = payload.voice_profile.strip()
        if payload.language is not None:
            agent.language = payload.language.strip()
        if payload.is_active is not None:
            agent.is_active = payload.is_active
        if payload.increment_demo_runs:
            agent.demo_runs_count += 1
        db.commit()
        db.refresh(agent)
        return VoiceAgentOut.model_validate(agent)

    def delete_agent(self, db: Session, agent_id: str) -> None:
        agent = db.get(VoiceAgent, agent_id)
        if agent is None:
            raise NotFoundError(f"Voice Agent '{agent_id}' not found.")
        db.delete(agent)
        db.commit()


class SchedulerLinkService:
    def list_links(self, db: Session) -> SchedulerLinkListOut:
        rows = list(db.scalars(select(SchedulerLink).order_by(SchedulerLink.created_at.desc())).all())
        return SchedulerLinkListOut(items=[SchedulerLinkOut.model_validate(r) for r in rows], total=len(rows))

    def create_link(self, db: Session, payload: SchedulerLinkCreate) -> SchedulerLinkOut:
        base_slug = _slugify(payload.slug or payload.title)
        slug = base_slug
        suffix = 2
        while db.scalar(select(SchedulerLink.id).where(SchedulerLink.slug == slug)) is not None:
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        link = SchedulerLink(
            title=payload.title.strip(),
            slug=slug,
            duration_minutes=payload.duration_minutes,
            availability_window=payload.availability_window.strip(),
            timezone=payload.timezone.strip(),
            auto_join_fred=payload.auto_join_fred,
            is_active=payload.is_active,
            description=payload.description.strip(),
        )
        db.add(link)
        db.commit()
        db.refresh(link)
        return SchedulerLinkOut.model_validate(link)

    def update_link(self, db: Session, link_id: str, payload: SchedulerLinkUpdate) -> SchedulerLinkOut:
        link = db.get(SchedulerLink, link_id)
        if link is None:
            raise NotFoundError(f"Scheduler Link '{link_id}' not found.")
        if payload.title is not None:
            link.title = payload.title.strip()
        if payload.duration_minutes is not None:
            link.duration_minutes = payload.duration_minutes
        if payload.availability_window is not None:
            link.availability_window = payload.availability_window.strip()
        if payload.timezone is not None:
            link.timezone = payload.timezone.strip()
        if payload.auto_join_fred is not None:
            link.auto_join_fred = payload.auto_join_fred
        if payload.is_active is not None:
            link.is_active = payload.is_active
        if payload.description is not None:
            link.description = payload.description.strip()
        db.commit()
        db.refresh(link)
        return SchedulerLinkOut.model_validate(link)

    def delete_link(self, db: Session, link_id: str) -> None:
        link = db.get(SchedulerLink, link_id)
        if link is None:
            raise NotFoundError(f"Scheduler Link '{link_id}' not found.")
        db.delete(link)
        db.commit()


class TeamMemberService:
    def list_members(self, db: Session) -> TeamMemberListOut:
        rows = list(db.scalars(select(TeamMember).order_by(TeamMember.created_at.asc())).all())
        return TeamMemberListOut(items=[TeamMemberOut.model_validate(r) for r in rows], total=len(rows))

    def invite_member(self, db: Session, payload: TeamMemberCreate) -> TeamMemberOut:
        email = payload.email.strip().lower()
        if "@" not in email or "." not in email.split("@")[-1]:
            raise ValidationDomainError("Please provide a valid email address.")
        existing = db.scalar(select(TeamMember).where(TeamMember.email == email))
        if existing is not None:
            raise ConflictError(f"Teammate '{email}' is already in this workspace.")
        derived_name = payload.name.strip() if payload.name and payload.name.strip() else email.split("@")[0].replace(".", " ").title()
        member = TeamMember(
            name=derived_name,
            email=email,
            role=payload.role,
            status="invited",
        )
        db.add(member)
        db.commit()
        db.refresh(member)
        return TeamMemberOut.model_validate(member)

    def update_member(self, db: Session, member_id: str, payload: TeamMemberUpdate) -> TeamMemberOut:
        member = db.get(TeamMember, member_id)
        if member is None:
            raise NotFoundError(f"Team member '{member_id}' not found.")
        if payload.name is not None:
            member.name = payload.name.strip()
        if payload.role is not None:
            member.role = payload.role
        if payload.status is not None:
            member.status = payload.status
        db.commit()
        db.refresh(member)
        return TeamMemberOut.model_validate(member)

    def delete_member(self, db: Session, member_id: str) -> None:
        member = db.get(TeamMember, member_id)
        if member is None:
            raise NotFoundError(f"Team member '{member_id}' not found.")
        if member.role == "admin":
            admin_count = db.scalar(select(func.count(TeamMember.id)).where(TeamMember.role == "admin")) or 0
            if admin_count <= 1:
                raise ValidationDomainError("Cannot remove the last workspace admin.")
        db.delete(member)
        db.commit()


class NotificationService:
    def list_notifications(
        self,
        db: Session,
        category: str | None = None,
        unread_only: bool = False,
    ) -> NotificationListOut:
        stmt = select(Notification).order_by(Notification.created_at.desc())
        if category in ("updates", "auto_fill", "status"):
            stmt = stmt.where(Notification.category == category)
        if unread_only:
            stmt = stmt.where(Notification.is_read.is_(False))
        rows = list(db.scalars(stmt).all())
        unread_count = db.scalar(select(func.count(Notification.id)).where(Notification.is_read.is_(False))) or 0
        return NotificationListOut(
            items=[NotificationOut.model_validate(r) for r in rows],
            total=len(rows),
            unread_count=int(unread_count),
        )

    def mark_read(self, db: Session, notification_id: str, is_read: bool) -> NotificationOut:
        notif = db.get(Notification, notification_id)
        if notif is None:
            raise NotFoundError(f"Notification '{notification_id}' not found.")
        notif.is_read = is_read
        db.commit()
        db.refresh(notif)
        return NotificationOut.model_validate(notif)

    def mark_all_read(self, db: Session) -> NotificationListOut:
        rows = list(db.scalars(select(Notification).where(Notification.is_read.is_(False))).all())
        for r in rows:
            r.is_read = True
        db.commit()
        return self.list_notifications(db)

    def delete_notification(self, db: Session, notification_id: str) -> None:
        notif = db.get(Notification, notification_id)
        if notif is None:
            raise NotFoundError(f"Notification '{notification_id}' not found.")
        db.delete(notif)
        db.commit()


class BriefsAndAnalyticsService:
    def get_daily_brief(self, db: Session) -> DailyBriefOut:
        meetings = list(
            db.scalars(
                select(Meeting)
                .options(
                    selectinload(Meeting.summary).selectinload(Summary.sections),
                    selectinload(Meeting.action_items),
                    selectinload(Meeting.topic_links).selectinload(MeetingTopic.topic),
                )
                .order_by(Meeting.started_at.desc())
            ).all()
        )

        recent_items: list[BriefMeetingSummaryItem] = []
        priority_tasks: list[BriefTaskItem] = []
        decisions: list[str] = []
        topic_counter: Counter[str] = Counter()
        open_tasks_total = 0
        high_priority_total = 0

        for m in meetings:
            m_open = [t for t in m.action_items if t.status != "completed"]
            open_tasks_total += len(m_open)
            for t in m_open:
                if t.priority == "high":
                    high_priority_total += 1
                priority_tasks.append(
                    BriefTaskItem(
                        task_id=t.id,
                        meeting_id=m.id,
                        meeting_title=m.title,
                        title=t.title,
                        owner_name=t.assignee_name,
                        priority=t.priority,
                        status=t.status,
                    )
                )
            for mt in m.topic_links:
                if mt.topic:
                    topic_counter[mt.topic.name] += 1
            if m.summary:
                for sec in sorted(m.summary.sections, key=lambda s: s.sort_order):
                    if sec.section_type == "decision":
                        for line in sec.content.splitlines():
                            cleaned = line.strip().lstrip("-• ").strip()
                            if cleaned:
                                decisions.append(f"{m.title}: {cleaned}")
            if len(recent_items) < 5:
                recent_items.append(
                    BriefMeetingSummaryItem(
                        meeting_id=m.id,
                        title=m.title,
                        platform=m.platform,
                        started_at=m.started_at,
                        duration_seconds=int(m.duration_ms // 1000),
                        overview=m.summary.overview if m.summary else m.description,
                        open_tasks_count=len(m_open),
                    )
                )

        # Sort tasks: high priority first
        priority_rank = {"high": 0, "medium": 1, "low": 2}
        priority_tasks.sort(key=lambda t: (priority_rank.get(t.priority, 3), t.title.lower()))

        return DailyBriefOut(
            generated_at=_utc_now(),
            source_notice="Generated deterministically from persisted SQLite meetings, summaries, and action items (local demo workspace).",
            total_meetings_analyzed=len(meetings),
            open_tasks_count=open_tasks_total,
            high_priority_tasks_count=high_priority_total,
            recent_meetings=recent_items,
            priority_tasks=priority_tasks[:10],
            key_decisions=decisions[:8],
            top_topics=[name for name, _ in topic_counter.most_common(8)],
        )

    def get_meeting_prep(self, db: Session) -> MeetingPrepOut:
        meetings = list(
            db.scalars(
                select(Meeting)
                .options(
                    selectinload(Meeting.summary).selectinload(Summary.sections),
                    selectinload(Meeting.action_items),
                    selectinload(Meeting.participant_links).selectinload(MeetingParticipant.participant),
                    selectinload(Meeting.topic_links).selectinload(MeetingTopic.topic),
                )
                .order_by(Meeting.started_at.desc())
                .limit(10)
            ).all()
        )

        prep_items: list[MeetingPrepItem] = []
        for m in meetings:
            participants = [mp.participant.display_name for mp in m.participant_links if mp.participant]
            topics = [mt.topic.name for mt in m.topic_links if mt.topic]
            talking_points: list[str] = []
            if m.summary:
                for sec in sorted(m.summary.sections, key=lambda s: s.sort_order):
                    if sec.section_type in ("key_points", "decision"):
                        for line in sec.content.splitlines():
                            cleaned = line.strip().lstrip("-• ").strip()
                            if cleaned and len(talking_points) < 5:
                                talking_points.append(cleaned)
            open_tasks = [
                BriefTaskItem(
                    task_id=t.id,
                    meeting_id=m.id,
                    meeting_title=m.title,
                    title=t.title,
                    owner_name=t.assignee_name,
                    priority=t.priority,
                    status=t.status,
                )
                for t in m.action_items
                if t.status != "completed"
            ]
            prep_items.append(
                MeetingPrepItem(
                    meeting_id=m.id,
                    title=m.title,
                    platform=m.platform,
                    started_at=m.started_at,
                    duration_seconds=int(m.duration_ms // 1000),
                    participants=participants,
                    topics=topics,
                    overview=m.summary.overview if m.summary else m.description,
                    talking_points=talking_points,
                    open_action_items=open_tasks,
                )
            )

        return MeetingPrepOut(
            generated_at=_utc_now(),
            source_notice="Prepared from persisted SQLite meeting history and open action items (no external calendar sync).",
            items=prep_items,
        )

    def get_analytics_overview(self, db: Session) -> AnalyticsOverviewOut:
        meetings = list(
            db.scalars(
                select(Meeting).options(
                    selectinload(Meeting.topic_links).selectinload(MeetingTopic.topic),
                )
            ).all()
        )
        tasks = list(db.scalars(select(ActionItem)).all())
        segments = list(db.scalars(select(TranscriptSegment)).all())

        total_duration_minutes = int(round(sum(m.duration_ms for m in meetings) / 60000.0))
        completed_tasks = sum(1 for t in tasks if t.status == "completed")
        open_tasks = len(tasks) - completed_tasks
        completion_rate = round((completed_tasks / len(tasks)) * 100.0, 1) if tasks else 0.0

        topic_counter: Counter[str] = Counter()
        platform_counter: Counter[str] = Counter()
        for m in meetings:
            platform_counter[m.platform] += 1
            for mt in m.topic_links:
                if mt.topic:
                    topic_counter[mt.topic.name] += 1

        speaker_segments: Counter[str] = Counter()
        speaker_words: Counter[str] = Counter()
        speaker_meetings: dict[str, set[str]] = {}
        for seg in segments:
            label = seg.speaker_label
            speaker_segments[label] += 1
            speaker_words[label] += len(seg.text.split())
            speaker_meetings.setdefault(label, set()).add(seg.meeting_id)

        top_speakers = [
            SpeakerMetricOverviewOut(
                speaker_label=label,
                segments_count=speaker_segments[label],
                total_words=speaker_words[label],
                meetings_count=len(speaker_meetings.get(label, set())),
            )
            for label, _ in speaker_words.most_common(8)
        ]

        return AnalyticsOverviewOut(
            generated_at=_utc_now(),
            source_notice="Computed directly from persisted SQLite meetings, transcripts, and action items.",
            total_meetings=len(meetings),
            total_duration_minutes=total_duration_minutes,
            total_transcript_segments=len(segments),
            total_tasks=len(tasks),
            completed_tasks=completed_tasks,
            open_tasks=open_tasks,
            task_completion_rate=completion_rate,
            top_topics=[TopicCountOut(topic=k, count=v) for k, v in topic_counter.most_common(8)],
            platforms=[PlatformCountOut(platform=k, count=v) for k, v in platform_counter.most_common()],
            top_speakers=top_speakers,
        )
