"""Thin sync FastAPI routes for Phase 7 dashboard features."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.dashboard_ext import (
    AISkillCreate,
    AISkillListOut,
    AISkillOut,
    AISkillRunRequest,
    AISkillRunResult,
    AISkillUpdate,
    AnalyticsOverviewOut,
    DailyBriefOut,
    MeetingPrepOut,
    NotificationListOut,
    NotificationOut,
    NotificationUpdate,
    SchedulerLinkCreate,
    SchedulerLinkListOut,
    SchedulerLinkOut,
    SchedulerLinkUpdate,
    TeamMemberCreate,
    TeamMemberListOut,
    TeamMemberOut,
    TeamMemberUpdate,
    VoiceAgentCreate,
    VoiceAgentListOut,
    VoiceAgentOut,
    VoiceAgentUpdate,
)
from app.services.dashboard_ext_service import (
    AISkillService,
    BriefsAndAnalyticsService,
    NotificationService,
    SchedulerLinkService,
    TeamMemberService,
    VoiceAgentService,
)

router = APIRouter(tags=["Dashboard Extensions"])

_skills = AISkillService()
_agents = VoiceAgentService()
_scheduler = SchedulerLinkService()
_team = TeamMemberService()
_notifications = NotificationService()
_briefs = BriefsAndAnalyticsService()


# --- AI Skills ---
@router.get("/ai-skills", response_model=AISkillListOut)
def list_ai_skills(
    category: str | None = Query(default=None),
    enabled_only: bool = Query(default=False),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> AISkillListOut:
    return _skills.list_skills(db, category=category, enabled_only=enabled_only, q=q)


@router.post("/ai-skills", response_model=AISkillOut, status_code=status.HTTP_201_CREATED)
def create_ai_skill(payload: AISkillCreate, db: Session = Depends(get_db)) -> AISkillOut:
    return _skills.create_skill(db, payload)


@router.patch("/ai-skills/{skill_id}", response_model=AISkillOut)
def update_ai_skill(skill_id: str, payload: AISkillUpdate, db: Session = Depends(get_db)) -> AISkillOut:
    return _skills.update_skill(db, skill_id, payload)


@router.delete("/ai-skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ai_skill(skill_id: str, db: Session = Depends(get_db)) -> Response:
    _skills.delete_skill(db, skill_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/ai-skills/{skill_id}/run", response_model=AISkillRunResult)
def run_ai_skill(skill_id: str, payload: AISkillRunRequest, db: Session = Depends(get_db)) -> AISkillRunResult:
    return _skills.run_skill(db, skill_id, payload.meeting_id)


# --- Voice Agents ---
@router.get("/voice-agents", response_model=VoiceAgentListOut)
def list_voice_agents(
    scope: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> VoiceAgentListOut:
    return _agents.list_agents(db, scope=scope)


@router.post("/voice-agents", response_model=VoiceAgentOut, status_code=status.HTTP_201_CREATED)
def create_voice_agent(payload: VoiceAgentCreate, db: Session = Depends(get_db)) -> VoiceAgentOut:
    return _agents.create_agent(db, payload)


@router.patch("/voice-agents/{agent_id}", response_model=VoiceAgentOut)
def update_voice_agent(agent_id: str, payload: VoiceAgentUpdate, db: Session = Depends(get_db)) -> VoiceAgentOut:
    return _agents.update_agent(db, agent_id, payload)


@router.delete("/voice-agents/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_voice_agent(agent_id: str, db: Session = Depends(get_db)) -> Response:
    _agents.delete_agent(db, agent_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Scheduler Links ---
@router.get("/scheduler-links", response_model=SchedulerLinkListOut)
def list_scheduler_links(db: Session = Depends(get_db)) -> SchedulerLinkListOut:
    return _scheduler.list_links(db)


@router.post("/scheduler-links", response_model=SchedulerLinkOut, status_code=status.HTTP_201_CREATED)
def create_scheduler_link(payload: SchedulerLinkCreate, db: Session = Depends(get_db)) -> SchedulerLinkOut:
    return _scheduler.create_link(db, payload)


@router.patch("/scheduler-links/{link_id}", response_model=SchedulerLinkOut)
def update_scheduler_link(link_id: str, payload: SchedulerLinkUpdate, db: Session = Depends(get_db)) -> SchedulerLinkOut:
    return _scheduler.update_link(db, link_id, payload)


@router.delete("/scheduler-links/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scheduler_link(link_id: str, db: Session = Depends(get_db)) -> Response:
    _scheduler.delete_link(db, link_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Team Members ---
@router.get("/team/members", response_model=TeamMemberListOut)
def list_team_members(db: Session = Depends(get_db)) -> TeamMemberListOut:
    return _team.list_members(db)


@router.post("/team/members", response_model=TeamMemberOut, status_code=status.HTTP_201_CREATED)
def invite_team_member(payload: TeamMemberCreate, db: Session = Depends(get_db)) -> TeamMemberOut:
    return _team.invite_member(db, payload)


@router.patch("/team/members/{member_id}", response_model=TeamMemberOut)
def update_team_member(member_id: str, payload: TeamMemberUpdate, db: Session = Depends(get_db)) -> TeamMemberOut:
    return _team.update_member(db, member_id, payload)


@router.delete("/team/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team_member(member_id: str, db: Session = Depends(get_db)) -> Response:
    _team.delete_member(db, member_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Notifications ---
@router.get("/notifications", response_model=NotificationListOut)
def list_notifications(
    category: str | None = Query(default=None),
    unread_only: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> NotificationListOut:
    return _notifications.list_notifications(db, category=category, unread_only=unread_only)


@router.patch("/notifications/{notification_id}", response_model=NotificationOut)
def update_notification(
    notification_id: str,
    payload: NotificationUpdate,
    db: Session = Depends(get_db),
) -> NotificationOut:
    return _notifications.mark_read(db, notification_id, payload.is_read)


@router.post("/notifications/read-all", response_model=NotificationListOut)
def mark_all_notifications_read(db: Session = Depends(get_db)) -> NotificationListOut:
    return _notifications.mark_all_read(db)


@router.delete("/notifications/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(notification_id: str, db: Session = Depends(get_db)) -> Response:
    _notifications.delete_notification(db, notification_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Grounded Briefs & Analytics ---
@router.get("/briefs/daily", response_model=DailyBriefOut)
def get_daily_brief(db: Session = Depends(get_db)) -> DailyBriefOut:
    return _briefs.get_daily_brief(db)


@router.get("/briefs/meeting-prep", response_model=MeetingPrepOut)
def get_meeting_prep(db: Session = Depends(get_db)) -> MeetingPrepOut:
    return _briefs.get_meeting_prep(db)


@router.get("/analytics/overview", response_model=AnalyticsOverviewOut)
def get_analytics_overview(db: Session = Depends(get_db)) -> AnalyticsOverviewOut:
    return _briefs.get_analytics_overview(db)
