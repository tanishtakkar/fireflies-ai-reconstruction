"""Idempotent deterministic seed engine populating 8 realistic Fireflies meetings."""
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


PARTICIPANT_SPECS = [
    ("Elena Rostova", "elena.rostova@acme.demo", "host"),
    ("Marcus Vance", "marcus.vance@acme.demo", "attendee"),
    ("Priya Nair", "priya.nair@acme.demo", "attendee"),
    ("Devon Brooks", "devon.brooks@acme.demo", "attendee"),
    ("Hannah Lin", "hannah.lin@acme.demo", "attendee"),
    ("Liam O'Connor", "liam.oconnor@acme.demo", "attendee"),
    ("Sofia Alvarez", "sofia.alvarez@northstar.demo", "attendee"),
    ("David Chen", "david.chen@sequoia-demo.local", "attendee"),
    ("Jordan Patel", "jordan.patel@candidate.demo", "attendee"),
]


def _build_seed_meetings() -> list[dict[str, Any]]:
    base_now = datetime(2026, 12, 10, 16, 0, tzinfo=timezone.utc)
    return [
        {
            "key": "meeting-1-product-strategy",
            "title": "Product Strategy Review",
            "description": "Q1 roadmap alignment covering conversation search, meeting templates, and enterprise rollout.",
            "platform": "google_meet",
            "status": "completed",
            "started_at": base_now - timedelta(days=1),
            "topics": ["Product", "Roadmap", "Strategy"],
            "participants": ["elena.rostova@acme.demo", "hannah.lin@acme.demo", "marcus.vance@acme.demo"],
            "segments": [
                ("Elena Rostova", 0, 14000, "Thanks everyone for joining the Q1 Product Strategy Review. Our main objective today is locking the top three initiatives before engineering capacity planning."),
                ("Hannah Lin", 14500, 29000, "Looking at customer interviews from November, instant full-text search across past calls was requested by seventy percent of enterprise accounts."),
                ("Marcus Vance", 29500, 44000, "From an infrastructure standpoint, SQLite FTS5 indexing gives us sub-fifty-millisecond search latency for single-workspace deployments with zero extra services."),
                ("Elena Rostova", 44500, 58000, "That keeps our deployment footprint lean. What about custom meeting summary templates for sales versus engineering teams?"),
                ("Hannah Lin", 58500, 73000, "Sales teams want MEDDIC qualification fields and risk flags, while engineering leads prioritize decisions, blockers, and linked Linear issues."),
                ("Marcus Vance", 73500, 88000, "We can store structured summary sections with deterministic ordering so every team template renders through the same schema."),
                ("Elena Rostova", 86000, 99000, "Jumping in slightly—let's make sure users can edit any generated section inline without losing version history or overwriting a teammate."),
                ("Marcus Vance", 99500, 114000, "Agreed. We are enforcing optimistic concurrency version checks on summaries, segments, and tasks so stale updates return a clean conflict prompt."),
                ("Hannah Lin", 114500, 129000, "Let's also check onboarding friction. Teams love trying the product immediately on the free plan without entering a credit card."),
                ("Elena Rostova", 129500, 143000, "Confirmed: free forever access with zero payment gate remains a core product principle for Q1."),
                ("Hannah Lin", 143500, 158000, "On the analytics side, we should compute speaker talk-time and words-per-minute strictly from timestamped segments so we never fabricate numbers for plain-text uploads."),
                ("Marcus Vance", 158500, 173000, "Yes, and for plain-text transcripts without source timestamps, we will surface an explicit unavailable indicator instead of guessing."),
                ("Elena Rostova", 173500, 188000, "Let's confirm the launch milestone. Can we target the Q1 beta release for January fifteenth?"),
                ("Marcus Vance", 188500, 202000, "January fifteenth is realistic if we finalize the search schema and import parsers by the end of this sprint."),
                ("Hannah Lin", 202500, 216000, "I will circulate the finalized Q1 PRD and design specs to engineering by Friday afternoon."),
                ("Elena Rostova", 216500, 230000, "Great alignment today. Let's recap our decisions and kick off sprint estimation tomorrow morning."),
            ],
            "overview": "Leadership aligned on three Q1 product priorities: fast FTS5 cross-meeting search, structured editable summary templates, and frictionless free-plan onboarding targeting a January 15 beta.",
            "keywords": ["roadmap", "fts5", "search", "templates", "onboarding", "concurrency"],
            "sections": [
                ("key_points", "Key Points", "- Enterprise accounts prioritized instant cross-meeting full-text search.\n- Structured summary sections support both Sales and Engineering workflows.\n- Speaker analytics will strictly rely on valid source timestamps.", 0),
                ("decision", "Decisions", "- Approved FTS5 search with optimistic concurrency across editable records.\n- Confirmed January 15 Q1 beta launch target and card-free free tier.", 86000),
                ("chapter", "Chapter 1: Search & Templates", "Evaluated customer demand for instant search and team-specific summary sections.", 0),
                ("chapter", "Chapter 2: Free Access & Release Timeline", "Confirmed zero-card free plan, honest plain-text analytics, and Jan 15 beta target.", 114500),
            ],
            "tasks": [
                ("Circulate finalized Q1 PRD and design specs to engineering", "Hannah Lin", "high", "open", 202500),
                ("Complete search schema and transcript import parsers before sprint close", "Marcus Vance", "high", "in_progress", 188500),
                ("Schedule Q1 beta readiness checkpoint for January 10", "Elena Rostova", "medium", "open", 173500),
            ],
        },
        {
            "key": "meeting-2-sprint-planning",
            "title": "Engineering Sprint Planning",
            "description": "Sprint 24 backlog grooming for FastAPI migrations, idempotent imports, and FTS5 triggers.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=2),
            "topics": ["Engineering", "Sprint", "Backend"],
            "participants": ["marcus.vance@acme.demo", "devon.brooks@acme.demo", "priya.nair@acme.demo"],
            "segments": [
                ("Marcus Vance", 0, 15000, "Welcome to Sprint 24 planning. We have forty story points of capacity after accounting for on-call rotation."),
                ("Devon Brooks", 15500, 31000, "First item is the twelve-table Alembic schema migration with foreign key enforcement and controlled WAL initialization."),
                ("Priya Nair", 31500, 47000, "Let's make sure WAL mode is configured once during startup initialization rather than repeated on every SQLAlchemy connection checkout."),
                ("Devon Brooks", 47500, 62000, "Good catch. I will keep foreign_keys, busy_timeout, and synchronous on the connect hook and test all four pragmas in pytest."),
                ("Marcus Vance", 62500, 78000, "Next is the transcript import pipeline supporting TXT, WebVTT, and JSON uploads up to five megabytes."),
                ("Priya Nair", 78500, 94000, "How should we handle retried client uploads when a network timeout happens right after commit?"),
                ("Devon Brooks", 94500, 110000, "We will inspect the Idempotency-Key header and SHA-256 checksum. Same key and payload returns the existing meeting; mismatched payload returns 409 Conflict."),
                ("Marcus Vance", 110500, 125000, "And if any step inside the import fails—say a malformed cue—SQLite must roll back cleanly with zero orphaned meetings."),
                ("Priya Nair", 125500, 141000, "What about FTS5 synchronization when someone edits a transcript segment inline?"),
                ("Devon Brooks", 141500, 156000, "Alembic migration 0002 adds AFTER INSERT, UPDATE, and DELETE triggers on meetings, segments, summaries, and action items."),
                ("Priya Nair", 156500, 171000, "Let's also add a parameterized LIKE fallback so search never crashes if a user types unusual punctuation."),
                ("Marcus Vance", 171500, 186000, "Agreed. Let's also wire the OpenAPI export script so frontend TypeScript types stay generated from FastAPI with zero drift."),
                ("Devon Brooks", 186500, 201000, "I will own the Alembic migrations, FTS5 triggers, and integration tests for rollback and concurrency."),
                ("Priya Nair", 201500, 217000, "I will build the TXT, VTT, and JSON parsers, export serializers, and contract verification checks."),
                ("Marcus Vance", 217500, 232000, "Perfect split. That totals thirty-six points, leaving four points of buffer for bug fixes."),
                ("Devon Brooks", 232500, 245000, "Sprint 24 is locked. Let's sync on Thursday to review the parser edge-case tests."),
            ],
            "overview": "Engineering locked 36 story points for Sprint 24 focusing on the 12-table Alembic schema, controlled SQLite WAL setup, idempotent TXT/VTT/JSON imports, FTS5 triggers, and OpenAPI type generation.",
            "keywords": ["alembic", "sqlite", "idempotency", "fts5", "parsers", "openapi"],
            "sections": [
                ("key_points", "Key Points", "- Controlled WAL initialization runs once at startup; FK and busy_timeout run per connection.\n- Idempotency-Key + SHA-256 prevents duplicate imports and flags payload mismatches with 409.\n- OpenAPI export keeps frontend TypeScript contracts synchronized.", 0),
                ("decision", "Decisions", "- Committed 36 story points with 4 points buffer for Sprint 24.\n- Approved FTS5 triggers plus parameterized LIKE fallback.", 141500),
                ("chapter", "Chapter 1: Schema & Pragmas", "Aligned on 12-table migration and SQLite pragma verification.", 0),
                ("chapter", "Chapter 2: Imports, Search & Contracts", "Assigned parsers, FTS5 triggers, and OpenAPI type generation.", 62500),
            ],
            "tasks": [
                ("Implement Alembic 0001/0002 migrations and pragma integration tests", "Devon Brooks", "high", "completed", 186500),
                ("Build TXT/VTT/JSON parsers and export serializers with edge-case tests", "Priya Nair", "high", "in_progress", 201500),
                ("Verify OpenAPI export and frontend contract check script", "Marcus Vance", "medium", "open", 171500),
            ],
        },
        {
            "key": "meeting-3-client-discovery",
            "title": "Client Discovery Call",
            "description": "Initial discovery with Northstar Logistics on meeting transcription, CRM logging, and security.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=3),
            "topics": ["Sales", "Discovery", "Enterprise"],
            "participants": ["liam.oconnor@acme.demo", "sofia.alvarez@northstar.demo", "hannah.lin@acme.demo"],
            "segments": [
                ("Liam O'Connor", 0, 14000, "Thanks for making time today, Sofia. We'd love to learn how Northstar Logistics currently handles meeting notes across your account teams."),
                ("Sofia Alvarez", 14500, 30000, "We have sixty account managers running client check-ins on Zoom and Teams every day, and notes are scattered across personal docs."),
                ("Liam O'Connor", 30500, 45000, "What is the biggest pain point when a deal transitions from sales to customer onboarding?"),
                ("Sofia Alvarez", 45500, 62000, "Context loss. Onboarding managers spend forty minutes re-asking questions the client already answered during discovery."),
                ("Hannah Lin", 62500, 78000, "With Fireflies, every call produces a speaker-labeled transcript, timestamped chapters, and an editable summary you can search across accounts."),
                ("Sofia Alvarez", 78500, 93000, "Can our managers click a specific action item and jump straight to that moment in the conversation?"),
                ("Hannah Lin", 93500, 108000, "Yes, each action item stores its source timestamp in milliseconds so clicking it seeks playback directly to that quote."),
                ("Sofia Alvarez", 108500, 124000, "How do you handle privacy and recording transparency? Our legal team requires clear visibility when a meeting is captured."),
                ("Liam O'Connor", 124500, 140000, "Workspace admins configure exact join rules—either all web-conference links, owned events only, or explicit manual invites."),
                ("Sofia Alvarez", 140500, 155000, "And can we export summaries into Markdown or JSON for our internal compliance archive?"),
                ("Hannah Lin", 155500, 170000, "Absolutely—Markdown, TXT, VTT, and structured JSON exports are built directly into every meeting view."),
                ("Sofia Alvarez", 170500, 185000, "That solves our archival requirement. We'd like to run a two-week pilot with twelve account managers starting next Monday."),
                ("Liam O'Connor", 185500, 200000, "Fantastic. I will send over the pilot onboarding guide and security overview right after this call."),
                ("Hannah Lin", 200500, 214000, "I'll also prepare a sample sales discovery workspace with HubSpot demo connectors for your kickoff."),
                ("Sofia Alvarez", 214500, 228000, "Let's invite our IT security lead to Thursday's technical review so we can clear the pilot checklist early."),
                ("Liam O'Connor", 228500, 240000, "Will send the calendar invite today. Thanks again, Sofia!"),
            ],
            "overview": "Northstar Logistics wants to eliminate context loss across 60 account managers and agreed to a 12-seat, two-week pilot pending Thursday's IT security review.",
            "keywords": ["northstar", "pilot", "onboarding", "exports", "security", "timestamps"],
            "sections": [
                ("key_points", "Key Points", "- 60 account managers currently lose context between sales and onboarding.\n- Timestamp-linked action items and MD/JSON compliance exports met key requirements.\n- Agreed on a 12-seat pilot starting next Monday.", 0),
                ("decision", "Decisions", "- Confirmed 12-user pilot scope and Thursday technical security review.", 170500),
                ("chapter", "Chapter 1: Current Workflow Pain Points", "Discussed scattered notes and onboarding handoff friction.", 0),
                ("chapter", "Chapter 2: Security, Exports & Pilot Next Steps", "Reviewed join-rule controls, compliance exports, and pilot timeline.", 108500),
            ],
            "tasks": [
                ("Send pilot onboarding guide and security overview to Sofia", "Liam O'Connor", "high", "open", 185500),
                ("Prepare sample sales discovery workspace for Northstar kickoff", "Hannah Lin", "medium", "open", 200500),
                ("Schedule Thursday technical review with Northstar IT security lead", "Liam O'Connor", "high", "completed", 214500),
            ],
        },
        {
            "key": "meeting-4-marketing-review",
            "title": "Marketing Performance Review",
            "description": "Monthly funnel analysis covering organic signups, free-plan activation, and Q4 campaign creatives.",
            "platform": "google_meet",
            "status": "completed",
            "started_at": base_now - timedelta(days=4),
            "topics": ["Marketing", "Growth", "Campaigns"],
            "participants": ["elena.rostova@acme.demo", "hannah.lin@acme.demo", "liam.oconnor@acme.demo"],
            "segments": [
                ("Elena Rostova", 0, 14000, "Let's review November marketing performance and lock our Q4 campaign creative adjustments."),
                ("Hannah Lin", 14500, 29000, "Organic signups grew twenty-eight percent month over month after launching the Scheduler announcement banner."),
                ("Liam O'Connor", 29500, 44000, "Sales-qualified demo requests from the integrations showcase page also converted at four point two percent."),
                ("Elena Rostova", 44500, 59000, "What happened to activation rate once users entered the five-step onboarding wizard?"),
                ("Hannah Lin", 59500, 75000, "Removing the forced credit-card wall lifted onboarding completion from fifty-one percent to seventy-nine percent."),
                ("Liam O'Connor", 75500, 90000, "Users who previewed Slack Assistant or Notetaker in Step 1 were twice as likely to import their first transcript."),
                ("Elena Rostova", 90500, 105000, "That validates our dynamic contextual showcase investment. Where are we seeing drop-off now?"),
                ("Hannah Lin", 105500, 120000, "Paid search ad creatives targeting generic note apps had higher bounce rates than meeting-intelligence keywords."),
                ("Elena Rostova", 120500, 135000, "Let's pause the generic note-taking ad set and reallocate twenty percent of budget to conversation intelligence and AI notetaker terms."),
                ("Liam O'Connor", 135500, 150000, "We should also publish two new customer workflow guides highlighting Engineering Sprint Planning and Client Discovery."),
                ("Hannah Lin", 150500, 165000, "Agreed. I will coordinate with design on refreshed dark-mode hero creatives before Tuesday."),
                ("Elena Rostova", 165500, 180000, "Make sure the security and FAQ sections remain prominent—enterprise buyers spend the most time reading those two blocks."),
                ("Liam O'Connor", 180500, 195000, "I'll share the top ten prospect questions from recent calls so we can keep the FAQ answers sharp."),
                ("Hannah Lin", 195500, 210000, "Let's also track weekly retention of users who complete at least four items in the Get Started checklist."),
                ("Elena Rostova", 210500, 224000, "Great metric. Let's review the updated Q4 creative performance in two weeks."),
                ("Liam O'Connor", 224500, 236000, "Sounds good—action items are clear."),
            ],
            "overview": "November organic signups rose 28% and card-free onboarding lifted completion to 79%. The team decided to reallocate 20% of paid budget from generic notes keywords to meeting-intelligence terms.",
            "keywords": ["signups", "activation", "onboarding", "creatives", "budget", "campaigns"],
            "sections": [
                ("key_points", "Key Points", "- Organic signups increased 28% MoM; card-free onboarding boosted completion to 79%.\n- Dynamic Step 1 previews doubled first-transcript import rates.\n- Generic note-app ads underperformed meeting-intelligence keywords.", 0),
                ("decision", "Decisions", "- Approved pausing generic note ad set and shifting 20% budget to AI notetaker terms.", 120500),
                ("chapter", "Chapter 1: Funnel & Activation Metrics", "Reviewed signup growth and onboarding conversion gains.", 0),
                ("chapter", "Chapter 2: Q4 Creative & Budget Shifts", "Decided budget reallocation and new customer workflow guides.", 105500),
            ],
            "tasks": [
                ("Reallocate 20% of paid search budget to meeting-intelligence keywords", "Elena Rostova", "high", "open", 120500),
                ("Deliver refreshed dark-mode hero creatives with design by Tuesday", "Hannah Lin", "medium", "in_progress", 150500),
                ("Send top 10 prospect questions for FAQ updates", "Liam O'Connor", "low", "completed", 180500),
            ],
        },
        {
            "key": "meeting-5-investor-update",
            "title": "Investor Update",
            "description": "Monthly board & investor check-in covering ARR growth, retention cohorts, and Q1 hiring.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=5),
            "topics": ["Finance", "Executive", "Investors"],
            "participants": ["elena.rostova@acme.demo", "david.chen@sequoia-demo.local", "marcus.vance@acme.demo"],
            "segments": [
                ("Elena Rostova", 0, 15000, "Thanks for joining our December investor update, David. I'll cover top-line growth and Marcus will share our technical roadmap."),
                ("David Chen", 15500, 28000, "Excited to hear the update—especially how free-to-team expansion is trending this quarter."),
                ("Elena Rostova", 28500, 44000, "Net new workspaces grew thirty-four percent in Q4, with weekly active teams retaining at eighty-eight percent at day sixty."),
                ("David Chen", 44500, 58000, "Eighty-eight percent day-sixty team retention is very strong. What is driving the stickiness?"),
                ("Elena Rostova", 58500, 74000, "Teams that search across three or more past meetings in their first two weeks almost never churn."),
                ("Marcus Vance", 74500, 90000, "To double down on that behavior, we built native FTS5 full-text search with millisecond timestamp jumping across transcripts and tasks."),
                ("David Chen", 90500, 105000, "How are gross margins looking given all the transcription and summary workloads?"),
                ("Marcus Vance", 105500, 121000, "Our modular monolith keeps infrastructure costs predictable, and deterministic local extraction handles baseline summaries with near-zero marginal cost."),
                ("David Chen", 121500, 136000, "Smart discipline. What does your Q1 hiring plan look like across engineering and go-to-market?"),
                ("Elena Rostova", 136500, 152000, "We are hiring two senior full-stack engineers and one solutions architect to support enterprise pilots like Northstar Logistics."),
                ("David Chen", 152500, 167000, "I know two strong staff-level candidates in San Francisco—happy to make warm introductions this week."),
                ("Elena Rostova", 167500, 182000, "That would be huge. We are also keeping eighteen months of runway with our current burn rate."),
                ("Marcus Vance", 182500, 197000, "Our next architecture milestone after Q1 beta is documenting the PostgreSQL and S3 migration boundary for multi-tenant enterprise scale."),
                ("David Chen", 197500, 211000, "Love that you're not over-engineering microservices prematurely while keeping clean adapter boundaries."),
                ("Elena Rostova", 211500, 226000, "I'll circulate the full December KPI deck and updated hiring plan by Friday."),
                ("David Chen", 226500, 238000, "Great progress team. Talk again in January!"),
            ],
            "overview": "Presented 34% Q4 workspace growth and 88% day-60 team retention driven by cross-meeting search. Reviewed disciplined infrastructure margins, 18-month runway, and Q1 engineering hiring.",
            "keywords": ["retention", "growth", "margins", "hiring", "runway", "architecture"],
            "sections": [
                ("key_points", "Key Points", "- Net new workspaces grew 34% in Q4 with 88% day-60 team retention.\n- Cross-meeting search is the #1 retention driver.\n- Runway remains 18 months while hiring 2 senior full-stack engineers and 1 solutions architect.", 0),
                ("decision", "Decisions", "- Maintain modular monolith through Q1 beta; document PostgreSQL/S3 scale boundary.", 182500),
                ("chapter", "Chapter 1: Growth & Retention Metrics", "Reviewed Q4 workspace expansion and day-60 retention cohorts.", 0),
                ("chapter", "Chapter 2: Margins, Hiring & Scale Plan", "Discussed lean infrastructure costs and Q1 hiring referrals.", 90500),
            ],
            "tasks": [
                ("Circulate December KPI deck and updated Q1 hiring plan", "Elena Rostova", "high", "open", 211500),
                ("Send warm introductions for two staff engineering candidates", "David Chen", "medium", "open", 152500),
            ],
        },
        {
            "key": "meeting-6-weekly-standup",
            "title": "Weekly Team Standup",
            "description": "Cross-functional weekly sync covering staging webhook blockers, release candidate status, and QA.",
            "platform": "ms_teams",
            "status": "completed",
            "started_at": base_now - timedelta(days=6),
            "topics": ["Standup", "Engineering", "QA"],
            "participants": ["devon.brooks@acme.demo", "priya.nair@acme.demo", "hannah.lin@acme.demo", "marcus.vance@acme.demo"],
            "segments": [
                ("Marcus Vance", 0, 12000, "Morning everyone! Let's run a quick fifteen-minute standup focused on blockers and release readiness."),
                ("Devon Brooks", 12500, 27000, "Yesterday I finished the SQLite foreign-key cascade tests. Today I'm investigating duplicate webhook deliveries QA saw in staging."),
                ("Priya Nair", 27500, 42000, "I checked the staging logs—the retry worker wasn't attaching the Idempotency-Key header on timeout retries."),
                ("Devon Brooks", 42500, 56000, "That explains it completely. Adding the deterministic key and unique constraint check will resolve the duplicate deliveries today."),
                ("Hannah Lin", 56500, 71000, "On design and frontend, Phase 3 workspace shell and all nine connector demo views passed typecheck and production build."),
                ("Marcus Vance", 71500, 85000, "Nice! Are there any remaining responsive issues on 375-pixel mobile screens?"),
                ("Hannah Lin", 85500, 100000, "Fixed the Fred mascot offset and switch thumb alignment in Tailwind v3—mobile drawer and quick actions stack cleanly now."),
                ("Priya Nair", 100500, 115000, "Today I am adding malformed WebVTT and oversized upload tests to confirm we return structured 422 and 413 error envelopes."),
                ("Marcus Vance", 115500, 130000, "Remember every error response must include the X-Request-ID correlation header for log tracing."),
                ("Priya Nair", 130500, 144000, "Verified—our global exception handler attaches X-Request-ID to AppError, RequestValidationError, and 500 responses."),
                ("Devon Brooks", 144500, 158000, "Also confirming our seed script is idempotent so CI and local developers can run it repeatedly without duplicate rows."),
                ("Hannah Lin", 158500, 172000, "Once the backend API is ready, I'll start preparing the Phase 5 Meeting Detail wireframes with the three-column dark layout."),
                ("Marcus Vance", 172500, 186000, "Let's cut the release candidate build once Devon merges the webhook retry fix this afternoon."),
                ("Devon Brooks", 186500, 198000, "PR will be up by two PM for Priya's review."),
                ("Priya Nair", 198500, 210000, "I'll review it right away so we stay on track for QA sign-off."),
                ("Marcus Vance", 210500, 222000, "Awesome—thanks everyone, have a productive day!"),
            ],
            "overview": "Team identified the root cause of staging duplicate webhook deliveries (missing Idempotency-Key on retries), confirmed Phase 3 frontend build health, and aligned on cutting the release candidate after Devon's PR.",
            "keywords": ["webhook", "staging", "idempotency", "release", "validation", "mobile"],
            "sections": [
                ("key_points", "Key Points", "- Staging duplicate webhooks traced to missing Idempotency-Key on timeout retries.\n- Phase 3 workspace shell and mobile fixes passed production build.\n- Error envelope tests for 413, 422, and X-Request-ID underway.", 0),
                ("decision", "Decisions", "- Cut release candidate build immediately after webhook retry PR merges.", 172500),
                ("chapter", "Chapter 1: Staging Blocker Triage", "Diagnosed and assigned webhook retry idempotency fix.", 12500),
                ("chapter", "Chapter 2: QA & Release Candidate Plan", "Aligned on parser error tests and RC timing.", 100500),
            ],
            "tasks": [
                ("Fix webhook retry idempotency key header and open PR by 2 PM", "Devon Brooks", "high", "in_progress", 42500),
                ("Add malformed VTT and oversized 5MB upload API tests", "Priya Nair", "high", "open", 100500),
                ("Review Devon's webhook PR and cut release candidate build", "Priya Nair", "medium", "open", 198500),
            ],
        },
        {
            "key": "meeting-7-ux-research",
            "title": "UX Research Discussion",
            "description": "Synthesis of 10 usability testing sessions on transcript playback sync and 3-column meeting review.",
            "platform": "google_meet",
            "status": "completed",
            "started_at": base_now - timedelta(days=7),
            "topics": ["UX", "Design", "Research"],
            "participants": ["hannah.lin@acme.demo", "elena.rostova@acme.demo", "priya.nair@acme.demo"],
            "segments": [
                ("Hannah Lin", 0, 15000, "We wrapped ten moderated usability sessions testing the three-column Meeting Detail workspace and transcript playback."),
                ("Elena Rostova", 15500, 28000, "What stood out most across participants reviewing long forty-minute calls?"),
                ("Hannah Lin", 28500, 44000, "Nine out of ten participants immediately clicked speaker timestamps in the right pane to verify exact wording behind summary bullets."),
                ("Priya Nair", 44500, 59000, "Did auto-scroll ever fight users when they manually scrolled up to read an earlier quote while playback was running?"),
                ("Hannah Lin", 59500, 75000, "Yes! Three users mentioned losing their place. Adding a manual-scroll pause with a subtle 'Sync to Playhead' button fixed it in prototype testing."),
                ("Elena Rostova", 75500, 90000, "Great insight. How did users react to the left-side Smart Search and Speaker Talk-Time bars?"),
                ("Hannah Lin", 90500, 106000, "Managers loved seeing talk-time percentage and WPM per speaker, and appreciated when heuristic sentiment was transparently labeled as local."),
                ("Priya Nair", 106500, 121000, "What about overlapping speakers when two people talk at the same time?"),
                ("Hannah Lin", 121500, 136000, "Highlighting all active overlapping segments while emphasizing the latest-started speaker felt completely natural to reviewers."),
                ("Elena Rostova", 136500, 151000, "How did inline transcript editing perform during testing?"),
                ("Hannah Lin", 151500, 167000, "Users wanted quick single-click editing to fix proper nouns or speaker names, with an unmistakable 'Edited' indicator and instant save."),
                ("Priya Nair", 167500, 182000, "And if another tab edited the same segment, our 409 conflict banner lets them reload cleanly without silent data loss."),
                ("Hannah Lin", 182500, 197000, "For mobile viewports, stacking the three columns into tabs—Summary, Transcript, and Insights—kept reading comfortable at 375 pixels."),
                ("Elena Rostova", 197500, 211000, "Let's incorporate the Sync-to-Playhead pill and tabbed mobile layout directly into Phase 5."),
                ("Hannah Lin", 211500, 225000, "I'll update the component handoff notes and share clips from the top three usability sessions today."),
                ("Priya Nair", 225500, 237000, "Super helpful research—this makes our Phase 5 implementation crystal clear."),
            ],
            "overview": "Synthesis of 10 usability sessions validated the 3-column Meeting Detail layout, highlighted the need for a 'Sync to Playhead' auto-scroll pause pill, and confirmed tabbed mobile panes for 375px screens.",
            "keywords": ["usability", "playback", "autoscroll", "speakers", "editing", "mobile"],
            "sections": [
                ("key_points", "Key Points", "- 9/10 testers clicked transcript timestamps to verify summary claims.\n- Pausing auto-scroll on manual scroll with a 'Sync to Playhead' pill eliminated scroll fighting.\n- Users valued transparent 'Heuristic (Local)' sentiment labeling.", 0),
                ("decision", "Decisions", "- Approved Sync-to-Playhead pill, overlap highlighting, and tabbed 375px mobile layout for Phase 5.", 197500),
                ("chapter", "Chapter 1: Playback & Auto-Scroll Findings", "Reviewed timestamp seeking and manual scroll behavior.", 0),
                ("chapter", "Chapter 2: Editing & Mobile Ergonomics", "Confirmed inline edit affordances and 3-tab mobile layout.", 136500),
            ],
            "tasks": [
                ("Update Phase 5 component handoff notes with Sync-to-Playhead pill spec", "Hannah Lin", "high", "open", 211500),
                ("Share usability session highlight clips with engineering", "Hannah Lin", "low", "open", 211500),
            ],
        },
        {
            "key": "meeting-8-hiring-interview",
            "title": "Hiring Interview",
            "description": "Senior Full-Stack Engineer system design and backend architecture interview with Jordan Patel.",
            "platform": "zoom",
            "status": "completed",
            "started_at": base_now - timedelta(days=8),
            "topics": ["Recruiting", "Engineering", "Interview"],
            "participants": ["marcus.vance@acme.demo", "devon.brooks@acme.demo", "jordan.patel@candidate.demo"],
            "segments": [
                ("Marcus Vance", 0, 14000, "Welcome Jordan! Thanks for taking the time to speak with Devon and me for the Senior Full-Stack Engineer role."),
                ("Jordan Patel", 14500, 27000, "Thanks for having me—I've been following your meeting intelligence architecture and am excited to dive in."),
                ("Marcus Vance", 27500, 43000, "Let's start with a practical system design question: how would you design reliable transcript storage and search in a modular monolith?"),
                ("Jordan Patel", 43500, 61000, "I'd normalize meetings, participants, and ordered transcript segments with integer millisecond timestamps, and index searchable fields in FTS5 or Postgres tsvector."),
                ("Devon Brooks", 61500, 76000, "Why integer milliseconds instead of floating-point seconds, and how would you handle overlapping speaker turns?"),
                ("Jordan Patel", 76500, 94000, "Integer milliseconds eliminate rounding drift during playback seek, and for overlapping turns I'd return all active ranges with a deterministic tie-breaker like latest start time."),
                ("Devon Brooks", 94500, 109000, "What happens if two users edit the same meeting summary simultaneously?"),
                ("Jordan Patel", 109500, 126000, "I'd add an integer version column for optimistic concurrency—checking expected_version on PATCH and returning HTTP 409 Conflict instead of silently overwriting."),
                ("Marcus Vance", 126500, 142000, "How do you keep frontend TypeScript API contracts from drifting away from FastAPI Pydantic schemas?"),
                ("Jordan Patel", 142500, 159000, "Export FastAPI's OpenAPI spec, generate TypeScript types automatically with openapi-typescript, and run a drift-detection check in CI."),
                ("Devon Brooks", 159500, 174000, "Tell us about a production database migration you owned that had tricky rollback constraints."),
                ("Jordan Patel", 174500, 193000, "At my last company we migrated a five-million-row event table using expand-and-contract Alembic migrations with batched backfills and zero downtime."),
                ("Marcus Vance", 193500, 208000, "Great depth across both backend reliability and frontend DX. What questions do you have for us?"),
                ("Jordan Patel", 208500, 223000, "How do you balance shipping fast on a small team while keeping test coverage strong?"),
                ("Devon Brooks", 223500, 238000, "We keep pure domain rules isolated from HTTP so unit tests run in milliseconds, paired with focused integration and API contract tests."),
                ("Marcus Vance", 238500, 250000, "Thanks Jordan—our recruiting team will follow up with next steps by Wednesday."),
            ],
            "overview": "Strong Senior Full-Stack interview with Jordan Patel demonstrating deep mastery of relational modeling, millisecond transcript timing, optimistic concurrency, OpenAPI contract generation, and zero-downtime Alembic migrations.",
            "keywords": ["interview", "architecture", "concurrency", "openapi", "alembic", "timestamps"],
            "sections": [
                ("key_points", "Key Points", "- Candidate proposed integer ms timestamps and deterministic overlap tie-breaking.\n- Articulated optimistic concurrency (409 Conflict) and OpenAPI-driven TypeScript contracts.\n- Demonstrated real experience with expand-and-contract Alembic migrations.", 0),
                ("decision", "Decisions", "- Strong hire signal for technical round; proceed to final founder chat.", 193500),
                ("chapter", "Chapter 1: System Design & Concurrency", "Covered relational schema, overlapping intervals, and optimistic locking.", 27500),
                ("chapter", "Chapter 2: API Contracts & Migrations", "Discussed OpenAPI typegen, Alembic migrations, and testing culture.", 126500),
            ],
            "tasks": [
                ("Submit written technical interview scorecard for Jordan Patel", "Marcus Vance", "high", "open", 238500),
                ("Coordinate final founder interview slot by Wednesday", "Devon Brooks", "medium", "open", 238500),
            ],
        },
    ]


def seed_database(db: Session) -> dict[str, int]:
    """Idempotently seed WorkspaceSettings + 8 rich realistic meetings."""
    created_meetings = 0
    created_segments = 0
    created_tasks = 0

    # 1. Ensure default WorkspaceSettings exists
    ws = db.scalar(select(WorkspaceSettings).where(WorkspaceSettings.id == "default"))
    if ws is None:
        db.add(WorkspaceSettings(id="default", plan_tier="free"))
        db.flush()

    # 2. Ensure participants exist
    participants_by_email: dict[str, Participant] = {}
    participants_by_name: dict[str, Participant] = {}
    for display_name, email, _ in PARTICIPANT_SPECS:
        existing = db.scalar(select(Participant).where(Participant.email == email))
        if existing is None:
            existing = Participant(
                id=_det_id(f"participant:{email}"),
                display_name=display_name,
                email=email,
                avatar_color=pick_avatar_color(email),
            )
            db.add(existing)
            db.flush()
        participants_by_email[email] = existing
        participants_by_name[display_name] = existing

    # 3. Seed each meeting idempotently by deterministic UUID
    for spec in _build_seed_meetings():
        meeting_id = _det_id(spec["key"])
        existing_meeting = db.scalar(select(Meeting).where(Meeting.id == meeting_id))
        if existing_meeting is not None:
            continue

        segments_spec = spec["segments"]
        duration_ms = max(seg[2] for seg in segments_spec)

        meeting = Meeting(
            id=meeting_id,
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

        # Topics
        for topic_name in spec["topics"]:
            slug = slugify_topic(topic_name)
            topic = db.scalar(select(Topic).where(Topic.slug == slug))
            if topic is None:
                topic = Topic(
                    id=_det_id(f"topic:{slug}"),
                    name=topic_name,
                    slug=slug,
                    color=pick_avatar_color(slug),
                )
                db.add(topic)
                db.flush()
            db.add(MeetingTopic(meeting_id=meeting.id, topic_id=topic.id))

        # Compute speaker talk time for meeting_participants
        talk_by_name: dict[str, int] = {}
        for spk, start_ms, end_ms, _ in segments_spec:
            talk_by_name[spk] = talk_by_name.get(spk, 0) + max(0, end_ms - start_ms)

        for idx, email in enumerate(spec["participants"]):
            p = participants_by_email[email]
            db.add(
                MeetingParticipant(
                    meeting_id=meeting.id,
                    participant_id=p.id,
                    role="host" if idx == 0 else "attendee",
                    talk_time_ms=talk_by_name.get(p.display_name, 0),
                )
            )

        # Transcript Segments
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

        # Summary + Sections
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

        # Action Items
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

    # Phase 7: Seed AI Skills, Voice Agents, Scheduler Links, Team Members, Notifications (idempotently)
    seed_skills = [
        ("skill-automation-finder", "Automation Finder", "automation-finder", "Engineering", "Identify repetitive engineering and operational tasks that could benefit from automation.", "Extract repetitive manual tasks, scripts, or handoffs discussed in the transcript.", "Fireflies", 72600, True, "#7C4DFF"),
        ("skill-process-improvement", "Process Improvement", "process-improvement", "Engineering", "Surface bottlenecks, handoff delays, and workflow improvements raised during calls.", "Highlight process blockers, root causes, and proposed workflow improvements.", "Fireflies", 59600, False, "#22C55E"),
        ("skill-feature-requirements", "Feature Requirements", "feature-requirements", "Engineering", "Extract user stories, acceptance criteria, and technical constraints from product calls.", "List feature requests, technical constraints, and acceptance criteria.", "Fireflies", 58100, False, "#6366F1"),
        ("skill-deal-risk", "Deal Risk Detector", "deal-risk-detector", "Sales", "Flag budget objections, timeline slips, competitor mentions, and procurement blockers.", "Identify pricing objections, security requirements, and timeline risks.", "Fireflies", 48400, True, "#EC4899"),
        ("skill-meddic", "MEDDIC Qualifier", "meddic-qualifier", "Sales", "Map Metrics, Economic Buyer, Decision Criteria, Pain, and Champion from discovery calls.", "Summarize customer metrics, decision criteria, and champion commitments.", "Fireflies", 41200, False, "#F59E0B"),
        ("skill-exec-brief", "Executive Brief", "executive-brief", "Product", "Condense long strategy reviews into a 4-bullet leadership readout with key decisions.", "Produce concise executive decisions and strategic milestones.", "Fireflies", 53900, False, "#3B82F6"),
        ("skill-customer-feedback", "Customer Feedback Tracker", "customer-feedback-tracker", "Product", "Group customer pain points, praise, and feature requests with speaker attribution.", "Extract customer quotes, usability friction, and requested capabilities.", "Fireflies", 36700, False, "#14B8A6"),
        ("skill-clinical-notes", "Structured Care Recap", "structured-care-recap", "Healthcare", "Organize intake discussions into structured follow-up checkpoints (demo template).", "Summarize key intake topics and follow-up actions.", "Fireflies", 19400, False, "#8B5CF6"),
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
        ("agent-screening", "Candidate Screening Agent", "my", "screening_interview", "Conduct a structured 10-minute screening interview covering Python, SQLite, and distributed systems fundamentals. Score clarity and problem solving.", "Hi! I am the Fireflies demo screening assistant. Ready for a few quick engineering questions?", "Nova (Neutral)", "English (US)", True, 3),
        ("agent-discovery", "Inbound Discovery Assistant", "team", "discovery_call", "Qualify inbound prospects by asking about team size, meeting volume, current notetaker workflow, and security requirements.", "Hello! Thanks for booking a discovery call. Tell me a bit about how your team captures meeting notes today.", "Aria (Warm)", "English (US)", True, 5),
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
        ("sched-15min", "15-Min Intro Call", "15-min-intro-call", 15, "Tue–Thu, 1:00 PM – 5:00 PM", "UTC", True, True, "Short introductory chat with Fred Notetaker auto-enabled."),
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
        ("team-elena", "Elena Rostova", "elena.rostova@acme.demo", "member", "active"),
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
        ("notif-daily-brief", "Your Daily Brief is ready", "Synthesized from 8 persisted workspace meetings and open high-priority tasks.", "updates", "Open Daily Brief", "/daily-brief", False),
        ("notif-ai-skills", "Try AI Skills on your meetings", "Enable Automation Finder or Deal Risk Detector to surface insights automatically.", "updates", "Explore AI Skills", "/ai-skills", False),
        ("notif-autofill", "Transcript FTS5 index synchronized", "All 128 transcript segments and 21 action items are indexed for instant Ctrl+K search.", "auto_fill", "Open Meetings", "/meetings", False),
        ("notif-scheduler", "Claim your free Scheduler booking link", "Configure availability and let Fred auto-join scheduled calls (local demo).", "status", "Configure Scheduler", "/scheduler", True),
        ("notif-free-plan", "Free Forever Workspace Active", "All meeting intelligence, transcript editing, exports, and AI Skills are unlocked with zero payment required.", "status", "View Plan Details", "/plan", True),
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
