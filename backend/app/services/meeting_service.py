from __future__ import annotations

from datetime import date
import math

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.domain.invariants import (
    DomainRuleError,
    validate_duration_ms,
    validate_meeting_platform,
    validate_meeting_status,
    validate_meeting_title,
)
from app.domain.transcript_engine import compute_speaker_analytics
from app.models.meeting import Meeting, utc_now
from app.models.summary import Summary
from app.repositories.meeting_repo import MeetingRepository, ParticipantRepository
from app.schemas.meeting import (
    MeetingCreateRequest,
    MeetingDetailOut,
    MeetingListItemOut,
    MeetingUpdateRequest,
    PaginatedMeetingsOut,
    ParticipantOut,
    SpeakerStatOut,
    TopicOut,
    TranscriptAnalyticsOut,
)


def _map_participants(meeting: Meeting) -> list[ParticipantOut]:
    return [
        ParticipantOut(
            id=link.participant.id,
            display_name=link.participant.display_name,
            email=link.participant.email,
            avatar_color=link.participant.avatar_color,
            role=link.role,
            talk_time_ms=link.talk_time_ms,
        )
        for link in meeting.participant_links
    ]


def _map_topics(meeting: Meeting) -> list[TopicOut]:
    return [
        TopicOut(
            id=link.topic.id,
            name=link.topic.name,
            slug=link.topic.slug,
            color=link.topic.color,
        )
        for link in meeting.topic_links
    ]


class MeetingService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.meeting_repo = MeetingRepository(db)
        self.participant_repo = ParticipantRepository(db)

    def list_meetings(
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
    ) -> PaginatedMeetingsOut:
        if date_from is not None and date_to is not None and date_from > date_to:
            raise ValidationDomainError("Start date cannot be after end date.")
        meetings, total = self.meeting_repo.list_filtered(
            q=q,
            status=status,
            platform=platform,
            topic=topic,
            participant_id=participant_id,
            date_from=date_from,
            date_to=date_to,
            sort=sort,
            page=page,
            page_size=page_size,
        )
        items = [
            MeetingListItemOut(
                id=m.id,
                title=m.title,
                description=m.description,
                status=m.status,
                platform=m.platform,
                started_at=m.started_at,
                duration_ms=m.duration_ms,
                language=m.language,
                version=m.version,
                participant_count=len(m.participant_links),
                segment_count=len(m.segments),
                open_task_count=sum(1 for t in m.action_items if t.status != "completed"),
                topics=_map_topics(m),
                participants=_map_participants(m),
                created_at=m.created_at,
                updated_at=m.updated_at,
            )
            for m in meetings
        ]
        total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
        return PaginatedMeetingsOut(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_meeting_detail(self, meeting_id: str) -> MeetingDetailOut:
        meeting = self.meeting_repo.get_by_id(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        seg_tuples = [
            (s.speaker_label, s.start_ms, s.end_ms, s.text, s.has_source_timestamps)
            for s in meeting.segments
        ]
        analytics = compute_speaker_analytics(seg_tuples)
        has_ts = bool(meeting.segments) and all(s.has_source_timestamps for s in meeting.segments)

        return MeetingDetailOut(
            id=meeting.id,
            title=meeting.title,
            description=meeting.description,
            status=meeting.status,
            platform=meeting.platform,
            started_at=meeting.started_at,
            duration_ms=meeting.duration_ms,
            language=meeting.language,
            version=meeting.version,
            participants=_map_participants(meeting),
            topics=_map_topics(meeting),
            segment_count=len(meeting.segments),
            has_source_timestamps=has_ts,
            open_task_count=sum(1 for t in meeting.action_items if t.status != "completed"),
            completed_task_count=sum(1 for t in meeting.action_items if t.status == "completed"),
            analytics=TranscriptAnalyticsOut(
                analytics_available=analytics.analytics_available,
                unavailable_reason=analytics.unavailable_reason,
                total_talk_time_ms=analytics.total_talk_time_ms,
                speakers=[
                    SpeakerStatOut(
                        speaker_label=s.speaker_label,
                        talk_time_ms=s.talk_time_ms,
                        talk_time_percent=s.talk_time_percent,
                        word_count=s.word_count,
                        wpm=s.wpm,
                        segment_count=s.segment_count,
                    )
                    for s in analytics.speakers
                ],
                sentiment_label=analytics.sentiment_label,
                sentiment_breakdown=analytics.sentiment_breakdown,
            ),
            created_at=meeting.created_at,
            updated_at=meeting.updated_at,
        )

    def create_meeting(self, payload: MeetingCreateRequest) -> MeetingDetailOut:
        try:
            title = validate_meeting_title(payload.title)
            duration_ms = validate_duration_ms(payload.duration_ms)
            status = validate_meeting_status(payload.status.value)
            platform = validate_meeting_platform(payload.platform.value)
        except DomainRuleError as exc:
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc

        try:
            meeting = Meeting(
                title=title,
                description=payload.description.strip() if payload.description else None,
                status=status,
                platform=platform,
                started_at=payload.started_at or utc_now(),
                duration_ms=duration_ms,
                language=payload.language.strip() or "en",
            )
            self.db.add(meeting)
            self.db.flush()

            if payload.participants:
                self.meeting_repo.replace_participants(
                    meeting,
                    [(p.display_name, p.email, p.role) for p in payload.participants],
                    self.participant_repo,
                )
            if payload.topics:
                self.meeting_repo.replace_topics(meeting, payload.topics)

            # Initialize empty summary record 1:1 with meeting
            self.db.add(
                Summary(
                    meeting_id=meeting.id,
                    overview="",
                    keywords_json="[]",
                    model_label="local-extractive-demo",
                )
            )
            self.db.commit()
        except DomainRuleError as exc:
            self.db.rollback()
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc
        except Exception:
            self.db.rollback()
            raise

        return self.get_meeting_detail(meeting.id)

    def update_meeting(self, meeting_id: str, payload: MeetingUpdateRequest) -> MeetingDetailOut:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")

        if meeting.version != payload.expected_version:
            raise ConflictError(
                f"Meeting version conflict: expected {payload.expected_version}, current is {meeting.version}.",
                details=[{"field": "expected_version", "issue": f"Current version is {meeting.version}"}],
            )

        try:
            if payload.title is not None:
                meeting.title = validate_meeting_title(payload.title)
            if payload.description is not None:
                meeting.description = payload.description.strip() or None
            if payload.status is not None:
                meeting.status = validate_meeting_status(payload.status.value)
            if payload.platform is not None:
                meeting.platform = validate_meeting_platform(payload.platform.value)
            if payload.started_at is not None:
                meeting.started_at = payload.started_at
            if payload.duration_ms is not None:
                meeting.duration_ms = validate_duration_ms(payload.duration_ms)
            if payload.language is not None:
                meeting.language = payload.language.strip() or "en"
            if payload.participants is not None:
                self.meeting_repo.replace_participants(
                    meeting,
                    [(p.display_name, p.email, p.role) for p in payload.participants],
                    self.participant_repo,
                )
            if payload.topics is not None:
                self.meeting_repo.replace_topics(meeting, payload.topics)

            meeting.version += 1
            meeting.updated_at = utc_now()
            self.db.commit()
        except DomainRuleError as exc:
            self.db.rollback()
            raise ValidationDomainError(
                exc.message,
                details=[{"field": exc.field, "issue": exc.message}],
            ) from exc
        except Exception:
            self.db.rollback()
            raise

        return self.get_meeting_detail(meeting.id)

    def delete_meeting(self, meeting_id: str) -> None:
        meeting = self.meeting_repo.get_for_update(meeting_id)
        if meeting is None:
            raise NotFoundError(f"Meeting '{meeting_id}' not found.")
        try:
            self.db.delete(meeting)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise
