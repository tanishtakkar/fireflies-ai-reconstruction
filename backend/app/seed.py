"""Idempotent deterministic minimal seed engine for Fireflies.ai workspace."""
from __future__ import annotations

import json
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import build_session_factory, init_sqlite_database
from app.domain.invariants import pick_avatar_color, slugify_topic
from app.models.dashboard_ext import (
    AISkill,
    Notification,
    SchedulerLink,
    TeamMember,
    VoiceAgent,
)
from app.models.meeting import Meeting, MeetingParticipant, MeetingTopic, Participant, Topic
from app.models.settings import WorkspaceSettings
from app.models.summary import Summary, SummarySection
from app.models.task import ActionItem
from app.models.transcript import TranscriptSegment

SEED_NAMESPACE = uuid.UUID("7f3b91a0-5d8e-4c2b-9f11-8e0a12b4c6d8")


def _det_id(key: str) -> str:
    return str(uuid.uuid5(SEED_NAMESPACE, key))


# Positively identified legacy demo seed keys removed during minimal-dataset cleanup.
# Only records matching these exact deterministic UUIDv5 IDs may be pruned.
OBSOLETE_MEETING_SEED_KEYS = (
    "meeting-3-client-discovery",
    "meeting-4-marketing-review",
    "meeting-6-weekly-standup",
    "meeting-7-ux-research",
    "meeting-8-hiring-interview",
)
OBSOLETE_SKILL_SEED_KEYS = (
    "skill-process-improvement",
    "skill-feature-requirements",
    "skill-meddic",
    "skill-exec-brief",
    "skill-customer-feedback",
    "skill-clinical-notes",
)
OBSOLETE_NOTIFICATION_SEED_KEYS = (
    "notif-autofill",
    "notif-scheduler",
    "notif-free-plan",
)
OBSOLETE_SCHEDULER_SEED_KEYS = ("sched-15min",)
OBSOLETE_TEAM_SEED_KEYS = ("team-elena",)

PARTICIPANT_SPECS = [
    ("Elena Rostova", "elena.rostova@acme.demo", "host"),
    ("Marcus Vance", "marcus.vance@acme.demo", "attendee"),
    ("Priya Nair", "priya.nair@acme.demo", "attendee"),
    ("Devon Brooks", "devon.brooks@acme.demo", "attendee"),
    ("Hannah Lin", "hannah.lin@acme.demo", "attendee"),
    ("David Chen", "david.chen@sequoia-demo.local", "attendee"),
]


def _build_seed_meetings() -> list[dict[str, Any]]:
    base_now = datetime(2026, 12, 10, 16, 0, tzinfo=timezone.utc)
    return [
        {
            "key": "meeting-1-product-strategy",
            "title": "Product Strategy Review",
            "description": "Q1 roadmap alignment on cross-meeting search, editable summaries, and free-plan onboarding.",
            "platform": "google_meet",
            "status": "completed",
            "started_at": base_now - timedelta(days=1),
            "topics": ["Product", "Roadmap"],
            "participants": ["elena.rostova@acme.demo", "hannah.lin@acme.demo", "marcus.vance@acme.demo"],
            "segments": [
                ("Elena Rostova", 0, 14000, "Thanks everyone for joining the Q1 Product Strategy Review. Our main goal today is locking the top initiatives before capacity planning."),
                ("Hannah Lin", 14500, 29000, "Customer interviews showed instant full-text search across past calls was the top request across teams."),
                ("Marcus Vance", 29500, 44000, "SQLite FTS5 indexing gives us fast search latency for a single workspace with zero extra infrastructure."),
                ("Elena Rostova", 44500, 58000, "Let's make sure users can edit summaries and transcripts inline with optimistic concurrency checks so teammates never overwrite each other."),
                ("Hannah Lin", 58500, 73000, "Confirmed: free forever access with zero payment card gate stays our core onboarding rule. I will share the Q1 spec by Friday."),
            ],
            "overview": "Aligned on three Q1 priorities: fast FTS5 cross-meeting search, inline editable summaries with optimistic concurrency, and card-free onboarding.",
            "keywords": ["roadmap", "fts5", "search", "summaries", "onboarding"],
            "sections": [
                ("key_points", "Key Points", "- Teams prioritized instant cross-meeting full-text search.\n- Inline summary and transcript edits require optimistic version checks.\n- Free plan access remains card-free.", 0),
                ("decision", "Decisions", "- Approved SQLite FTS5 search and optimistic concurrency across editable records.\n- Confirmed Q1 beta target for January 15.", 44500),
                ("chapter", "Chapter 1: Search & Editing", "Reviewed customer demand for instant search and safe inline editing.", 0),
                ("chapter", "Chapter 2: Onboarding & Timeline", "Confirmed zero-card free plan and Friday PRD delivery.", 58500),
            ],
            "tasks": [
                ("Circulate finalized Q1 PRD and design specs to engineering", "Hannah Lin", "high", "open", 58500),
                ("Complete search schema and transcript import parsers before sprint close", "Marcus Vance", "high", "in_progress", 29500),
                ("Schedule Q1 beta readiness checkpoint for January 10", "Elena Rostova", "medium", "open", 44500),
            ],
        },
        {
            "key": "meeting-2-sprint-planning",
            "title": "Engineering Sprint Planning",
            "description": "Sprint 24 backlog alignment for Alembic migrations, idempotent imports, and FTS5 triggers.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=2),
            "topics": ["Engineering", "Backend"],
            "participants": ["marcus.vance@acme.demo", "devon.brooks@acme.demo", "priya.nair@acme.demo"],
            "segments": [
                ("Marcus Vance", 0, 15000, "Welcome to Sprint 24 planning. We have thirty-six story points of capacity after on-call rotation."),
                ("Devon Brooks", 15500, 31000, "First item is the Alembic schema migration with foreign key enforcement and startup WAL initialization."),
                ("Priya Nair", 31500, 47000, "For transcript imports, we will support TXT, WebVTT, and JSON uploads with Idempotency-Key deduplication."),
                ("Devon Brooks", 47500, 62000, "Alembic migration 0002 adds AFTER INSERT, UPDATE, and DELETE FTS5 triggers so edits stay indexed immediately."),
                ("Marcus Vance", 62500, 78000, "Let's keep OpenAPI type generation wired so frontend TypeScript contracts stay synchronized with FastAPI."),
            ],
            "overview": "Locked Sprint 24 scope around Alembic migrations, WAL initialization, idempotent TXT/VTT/JSON imports, FTS5 triggers, and OpenAPI contract sync.",
            "keywords": ["alembic", "sqlite", "idempotency", "fts5", "openapi"],
            "sections": [
                ("key_points", "Key Points", "- WAL mode initializes once at startup; foreign keys and busy_timeout apply per connection.\n- Idempotency-Key + SHA-256 prevents duplicate transcript imports.\n- OpenAPI export keeps frontend TypeScript types synchronized.", 0),
                ("decision", "Decisions", "- Committed 36 story points for Sprint 24.\n- Approved FTS5 triggers with parameterized LIKE fallback.", 47500),
                ("chapter", "Chapter 1: Migrations & Imports", "Aligned on SQLite pragmas and idempotent upload handling.", 0),
                ("chapter", "Chapter 2: Search & Contracts", "Assigned FTS5 triggers and OpenAPI schema generation.", 47500),
            ],
            "tasks": [
                ("Implement Alembic migrations and SQLite pragma integration tests", "Devon Brooks", "high", "completed", 15500),
                ("Build TXT, VTT, and JSON parsers with edge-case tests", "Priya Nair", "high", "in_progress", 31500),
            ],
        },
        {
            "key": "meeting-5-investor-update",
            "title": "Investor Update",
            "description": "Monthly metrics review covering retention, enterprise pipeline, and Q1 hiring plan.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=3),
            "topics": ["Investors", "Executive"],
            "participants": ["elena.rostova@acme.demo", "marcus.vance@acme.demo", "david.chen@sequoia-demo.local"],
            "segments": [
                ("Elena Rostova", 0, 15000, "Thanks for joining our December investor update, David. Net revenue retention reached one hundred eighteen percent this quarter."),
                ("David Chen", 15500, 30000, "Strong retention trend. What is driving expansion inside existing team accounts?"),
                ("Elena Rostova", 30500, 46000, "Teams adopt the free tier for meeting notes, then expand once cross-meeting search and task tracking become daily habits."),
                ("Marcus Vance", 46500, 62000, "Infrastructure costs stayed flat because our modular architecture avoids unnecessary microservice overhead."),
                ("David Chen", 62500, 77000, "Great discipline. Please circulate the December KPI deck and Q1 engineering hiring plan before the board call."),
            ],
            "overview": "Reviewed December metrics: 118% net revenue retention, strong organic team expansion from search and tasks, and flat infrastructure costs.",
            "keywords": ["retention", "investors", "kpi", "hiring", "expansion"],
            "sections": [
                ("key_points", "Key Points", "- Net revenue retention reached 118% in Q4.\n- Cross-meeting search and action items drive organic team expansion.\n- Lean architecture kept infrastructure costs flat.", 0),
                ("decision", "Decisions", "- Prioritize two senior full-stack engineering hires in Q1.\n- Share December KPI deck ahead of the board meeting.", 62500),
                ("chapter", "Chapter 1: Retention & Growth", "Discussed Q4 net retention and bottom-up team adoption.", 0),
                ("chapter", "Chapter 2: Infrastructure & Hiring", "Reviewed lean infrastructure efficiency and Q1 hiring plan.", 46500),
            ],
            "tasks": [
                ("Circulate December KPI deck and updated Q1 hiring plan", "Elena Rostova", "high", "open", 62500),
                ("Prepare Q1 infrastructure cost projection for board packet", "Marcus Vance", "medium", "open", 46500),
            ],
        },
    ]


def prune_obsolete_demo_seeds(db: Session) -> dict[str, int]:
    """Safely remove ONLY positively identified obsolete deterministic seed records.

    User-created meetings, transcripts, summaries, tasks, conversations, and settings
    have non-deterministic UUIDs and are strictly preserved.
    """
    removed = {"meetings": 0, "skills": 0, "notifications": 0, "scheduler_links": 0, "team_members": 0}

    for key in OBSOLETE_MEETING_SEED_KEYS:
        row = db.get(Meeting, _det_id(key))
        if row is not None:
            db.delete(row)
            removed["meetings"] += 1

    for key in OBSOLETE_SKILL_SEED_KEYS:
        row = db.get(AISkill, _det_id(key))
        if row is not None:
            db.delete(row)
            removed["skills"] += 1

    for key in OBSOLETE_NOTIFICATION_SEED_KEYS:
        row = db.get(Notification, _det_id(key))
        if row is not None:
            db.delete(row)
            removed["notifications"] += 1

    for key in OBSOLETE_SCHEDULER_SEED_KEYS:
        row = db.get(SchedulerLink, _det_id(key))
        if row is not None:
            db.delete(row)
            removed["scheduler_links"] += 1

    for key in OBSOLETE_TEAM_SEED_KEYS:
        row = db.get(TeamMember, _det_id(key))
        if row is not None:
            db.delete(row)
            removed["team_members"] += 1

    # Also reset inflated synthetic usage_count on retained seeded skills/agents if untouched
    for key in ("skill-automation-finder", "skill-deal-risk"):
        sk = db.get(AISkill, _det_id(key))
        if sk is not None and sk.usage_count >= 1000:
            sk.usage_count = 0

    db.commit()
    return removed


def seed_database(db: Session) -> dict[str, int]:
    """Idempotently populate minimal realistic sample workspace data."""
    if db.get(WorkspaceSettings, "default") is None:
        db.add(WorkspaceSettings(id="default"))
        db.flush()

    participants_by_email: dict[str, Participant] = {}
    participants_by_name: dict[str, Participant] = {}
    for display_name, email, _default_role in PARTICIPANT_SPECS:
        pid = _det_id(f"participant:{email}")
        existing = db.get(Participant, pid)
        if existing is None:
            existing = db.scalar(select(Participant).where(Participant.email == email))
        if existing is None:
            existing = Participant(
                id=pid,
                display_name=display_name,
                email=email,
                avatar_color=pick_avatar_color(display_name),
            )
            db.add(existing)
            db.flush()
        participants_by_email[email] = existing
        participants_by_name[display_name] = existing

    created_meetings = 0
    created_segments = 0
    created_tasks = 0

    for spec in _build_seed_meetings():
        mid = _det_id(spec["key"])
        if db.get(Meeting, mid) is not None:
            continue

        segments_spec: list[tuple[str, int, int, str]] = spec["segments"]
        duration_ms = max(end for _, _, end, _ in segments_spec)
        meeting = Meeting(
            id=mid,
            title=spec["title"],
            description=spec["description"],
            status=spec["status"],
            platform=spec["platform"],
            started_at=spec["started_at"],
            duration_ms=duration_ms,
            language="en",
        )
        db.add(meeting)
        db.flush()
        created_meetings += 1

        for idx, email in enumerate(spec["participants"]):
            p = participants_by_email[email]
            db.add(
                MeetingParticipant(
                    meeting_id=meeting.id,
                    participant_id=p.id,
                    role="host" if idx == 0 else "attendee",
                )
            )

        for topic_name in spec["topics"]:
            slug = slugify_topic(topic_name)
            topic = db.scalar(select(Topic).where(Topic.slug == slug))
            if topic is None:
                topic = Topic(id=_det_id(f"topic:{slug}"), name=topic_name, slug=slug)
                db.add(topic)
                db.flush()
            db.add(
                MeetingTopic(
                    meeting_id=meeting.id,
                    topic_id=topic.id,
                )
            )

        for seq_idx, (spk, start_ms, end_ms, txt) in enumerate(segments_spec):
            p = participants_by_name.get(spk)
            db.add(
                TranscriptSegment(
                    id=_det_id(f"{spec['key']}:seg:{seq_idx}"),
                    meeting_id=meeting.id,
                    participant_id=p.id if p else None,
                    speaker_label=spk,
                    sequence_index=seq_idx,
                    start_ms=start_ms,
                    end_ms=end_ms,
                    has_source_timestamps=True,
                    text=txt,
                    confidence=0.97,
                )
            )
            created_segments += 1

        summary = Summary(
            id=_det_id(f"{spec['key']}:summary"),
            meeting_id=meeting.id,
            overview=spec["overview"],
            keywords_json=json.dumps(spec["keywords"]),
            model_label="local-extractive-demo",
        )
        db.add(summary)
        db.flush()

        for sort_idx, (sec_type, sec_title, sec_content, start_ms) in enumerate(spec["sections"]):
            db.add(
                SummarySection(
                    id=_det_id(f"{spec['key']}:sec:{sort_idx}"),
                    summary_id=summary.id,
                    section_type=sec_type,
                    title=sec_title,
                    content=sec_content,
                    start_ms=start_ms,
                    sort_order=sort_idx,
                )
            )

        for t_idx, (t_title, assignee_name, priority, status, ts_ms) in enumerate(spec["tasks"]):
            p = participants_by_name.get(assignee_name)
            db.add(
                ActionItem(
                    id=_det_id(f"{spec['key']}:task:{t_idx}"),
                    meeting_id=meeting.id,
                    assignee_participant_id=p.id if p else None,
                    assignee_name=assignee_name,
                    title=t_title,
                    status=status,
                    priority=priority,
                    due_date=date(2026, 12, 18),
                    source_timestamp_ms=ts_ms,
                )
            )
            created_tasks += 1

    # Minimal representative secondary entities
    seed_skills = [
        ("skill-automation-finder", "Automation Finder", "automation-finder", "Engineering", "Identify repetitive engineering and operational tasks discussed in calls.", "Extract repetitive manual tasks, scripts, or handoffs discussed in the transcript.", "Fireflies", 0, True, "#7045EA"),
        ("skill-deal-risk", "Deal Risk Detector", "deal-risk-detector", "Sales", "Flag budget objections, timeline slips, and security requirements.", "Identify pricing objections, security requirements, and timeline risks.", "Fireflies", 0, True, "#EC4899"),
    ]
    for key, name, slug, cat, desc, prompt, author, usage, enabled, color in seed_skills:
        sid = _det_id(key)
        if db.get(AISkill, sid) is None and db.scalar(select(AISkill.id).where(AISkill.slug == slug)) is None:
            db.add(
                AISkill(
                    id=sid,
                    name=name,
                    slug=slug,
                    category=cat,
                    description=desc,
                    prompt_template=prompt,
                    author=author,
                    usage_count=usage,
                    is_enabled=enabled,
                    is_custom=False,
                    icon_color=color,
                )
            )

    seed_agents = [
        ("agent-screening", "Candidate Screening Agent", "my", "screening_interview", "Conduct a structured 10-minute screening covering Python, SQLite, and API design.", "Hi! Ready for a few quick engineering screening questions?", "Nova (Neutral)", "English (US)", True, 0),
        ("agent-discovery", "Inbound Discovery Assistant", "team", "discovery_call", "Qualify inbound prospects on team size, meeting volume, and security requirements.", "Hello! Tell me how your team currently captures meeting notes.", "Aria (Warm)", "English (US)", True, 0),
    ]
    for key, name, scope, ttype, instr, greet, voice, lang, active, runs in seed_agents:
        aid = _det_id(key)
        if db.get(VoiceAgent, aid) is None:
            db.add(
                VoiceAgent(
                    id=aid,
                    name=name,
                    scope=scope,
                    template_type=ttype,
                    instructions=instr,
                    greeting=greet,
                    voice_profile=voice,
                    language=lang,
                    is_active=active,
                    demo_runs_count=runs,
                )
            )

    seed_links = [
        ("sched-30min", "30-Min Product Sync", "30-min-product-sync", 30, "Mon–Fri, 10:00 AM – 4:00 PM", "UTC", True, True, "Quick alignment on roadmap priorities, transcripts, or engineering questions."),
    ]
    for key, title, slug, dur, window, tz, auto_fred, active, desc in seed_links:
        lid = _det_id(key)
        if db.get(SchedulerLink, lid) is None and db.scalar(select(SchedulerLink.id).where(SchedulerLink.slug == slug)) is None:
            db.add(
                SchedulerLink(
                    id=lid,
                    title=title,
                    slug=slug,
                    duration_minutes=dur,
                    availability_window=window,
                    timezone=tz,
                    auto_join_fred=auto_fred,
                    is_active=active,
                    description=desc,
                )
            )

    seed_members = [
        ("team-alex", "Alex Morgan", "alex.morgan@demo.fireflies.local", "admin", "active"),
    ]
    for key, name, email, role, status_val in seed_members:
        mid = _det_id(key)
        if db.get(TeamMember, mid) is None and db.scalar(select(TeamMember.id).where(TeamMember.email == email)) is None:
            db.add(
                TeamMember(
                    id=mid,
                    name=name,
                    email=email,
                    role=role,
                    status=status_val,
                )
            )

    seed_notifs = [
        ("notif-daily-brief", "Your Daily Brief is ready", "Synthesized from your recent meetings and open follow-ups.", "updates", "Open Daily Brief", "/daily-brief", False),
        ("notif-ai-skills", "Try AI Skills on your meetings", "Run Automation Finder or Deal Risk Detector on any persisted transcript.", "updates", "Explore AI Skills", "/ai-skills", False),
    ]
    for key, title, body, cat, act_label, act_href, is_read in seed_notifs:
        nid = _det_id(key)
        if db.get(Notification, nid) is None:
            db.add(
                Notification(
                    id=nid,
                    title=title,
                    body=body,
                    category=cat,
                    action_label=act_label,
                    action_href=act_href,
                    is_read=is_read,
                )
            )

    db.commit()
    return {
        "created_meetings": created_meetings,
        "created_segments": created_segments,
        "created_tasks": created_tasks,
    }


def main() -> None:
    settings = get_settings()
    engine, session_factory = build_session_factory(settings)
    init_sqlite_database(engine, settings.database_url)
    with session_factory() as db:
        result = seed_database(db)
    engine.dispose()
    print(f"Seed complete: {json.dumps(result)}")


if __name__ == "__main__":
    main()
