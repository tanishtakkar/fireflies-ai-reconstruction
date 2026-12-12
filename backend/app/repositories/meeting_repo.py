from __future__ import annotations

from datetime import date, datetime, time, timezone

from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session, selectinload

from app.domain.invariants import pick_avatar_color, slugify_topic
from app.models.meeting import Meeting, MeetingParticipant, MeetingTopic, Participant, Topic


class ParticipantRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_or_create(
        self,
        display_name: str,
        email: str | None = None,
    ) -> Participant:
        clean_name = display_name.strip()
        clean_email = email.strip().lower() if email and email.strip() else None

        if clean_email:
            existing = self.db.scalar(select(Participant).where(Participant.email == clean_email))
            if existing is not None:
                return existing
        else:
            existing = self.db.scalar(
                select(Participant).where(
                    func.lower(Participant.display_name) == clean_name.lower(),
                    Participant.email.is_(None),
                )
            )
            if existing is not None:
                return existing

        participant = Participant(
            display_name=clean_name,
            email=clean_email,
            avatar_color=pick_avatar_color(clean_email or clean_name),
        )
        self.db.add(participant)
        self.db.flush()
        return participant


class MeetingRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, meeting_id: str) -> Meeting | None:
        stmt = (
            select(Meeting)
            .where(Meeting.id == meeting_id)
            .options(
                selectinload(Meeting.participant_links).selectinload(MeetingParticipant.participant),
                selectinload(Meeting.topic_links).selectinload(MeetingTopic.topic),
                selectinload(Meeting.summary),
                selectinload(Meeting.segments),
                selectinload(Meeting.action_items),
            )
        )
        return self.db.scalar(stmt)

    def get_for_update(self, meeting_id: str) -> Meeting | None:
        return self.db.scalar(select(Meeting).where(Meeting.id == meeting_id))

    def list_filtered(
        self,
        *,
        q: str | None = None,
        status: str | None = None,
        platform: str | None = None,
        topic: str | None = None,
        participant_id: str | None = None,
        date_from: date | None = None,
        date_to: date | None = None,
        sort: str = "started_at_desc",
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[Meeting], int]:
        stmt = select(Meeting)

        if q and q.strip():
            pattern = f"%{q.strip().lower()}%"
            stmt = stmt.where(
                func.lower(Meeting.title).like(pattern)
                | func.lower(func.coalesce(Meeting.description, "")).like(pattern)
            )
        if status:
            stmt = stmt.where(Meeting.status == status)
        if platform:
            stmt = stmt.where(Meeting.platform == platform)
        if date_from is not None:
            start_dt = datetime.combine(date_from, time.min, tzinfo=timezone.utc)
            stmt = stmt.where(Meeting.started_at >= start_dt)
        if date_to is not None:
            end_dt = datetime.combine(date_to, time.max, tzinfo=timezone.utc)
            stmt = stmt.where(Meeting.started_at <= end_dt)
        if topic and topic.strip():
            topic_clean = topic.strip().lower()
            stmt = (
                stmt.join(MeetingTopic, MeetingTopic.meeting_id == Meeting.id)
                .join(Topic, Topic.id == MeetingTopic.topic_id)
                .where(
                    (func.lower(Topic.slug) == topic_clean)
                    | (func.lower(Topic.name) == topic_clean)
                )
            )
        if participant_id:
            stmt = stmt.join(
                MeetingParticipant, MeetingParticipant.meeting_id == Meeting.id
            ).where(MeetingParticipant.participant_id == participant_id)

        count_stmt = select(func.count()).select_from(stmt.distinct().subquery())
        total = int(self.db.scalar(count_stmt) or 0)

        order_map = {
            "started_at_desc": desc(Meeting.started_at),
            "started_at_asc": asc(Meeting.started_at),
            "title_asc": asc(func.lower(Meeting.title)),
            "title_desc": desc(func.lower(Meeting.title)),
            "duration_desc": desc(Meeting.duration_ms),
        }
        order_col = order_map.get(sort, desc(Meeting.started_at))

        offset = (page - 1) * page_size
        items_stmt = (
            stmt.distinct()
            .order_by(order_col, desc(Meeting.created_at))
            .offset(offset)
            .limit(page_size)
            .options(
                selectinload(Meeting.participant_links).selectinload(MeetingParticipant.participant),
                selectinload(Meeting.topic_links).selectinload(MeetingTopic.topic),
                selectinload(Meeting.action_items),
                selectinload(Meeting.segments),
            )
        )
        items = list(self.db.scalars(items_stmt).all())
        return items, total

    def get_or_create_topic(self, name: str) -> Topic:
        slug = slugify_topic(name)
        existing = self.db.scalar(select(Topic).where(Topic.slug == slug))
        if existing is not None:
            return existing
        topic = Topic(name=name.strip(), slug=slug, color=pick_avatar_color(slug))
        self.db.add(topic)
        self.db.flush()
        return topic

    def replace_topics(self, meeting: Meeting, topic_names: list[str]) -> None:
        self.db.query(MeetingTopic).filter(MeetingTopic.meeting_id == meeting.id).delete()
        seen: set[str] = set()
        for raw_name in topic_names:
            clean = raw_name.strip()
            if not clean:
                continue
            topic = self.get_or_create_topic(clean)
            if topic.id not in seen:
                seen.add(topic.id)
                self.db.add(MeetingTopic(meeting_id=meeting.id, topic_id=topic.id))

    def replace_participants(
        self,
        meeting: Meeting,
        participants_data: list[tuple[str, str | None, str]],
        participant_repo: ParticipantRepository,
    ) -> None:
        self.db.query(MeetingParticipant).filter(
            MeetingParticipant.meeting_id == meeting.id
        ).delete()
        seen: set[str] = set()
        for display_name, email, role in participants_data:
            p = participant_repo.get_or_create(display_name, email)
            if p.id not in seen:
                seen.add(p.id)
                self.db.add(
                    MeetingParticipant(
                        meeting_id=meeting.id,
                        participant_id=p.id,
                        role=role or "attendee",
                        talk_time_ms=0,
                    )
                )
