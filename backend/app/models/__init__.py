"""SQLAlchemy 2.0 ORM declarative models (12 core + 5 dashboard + 2 chat tables)."""
from app.models.chat import ChatConversation, ChatMessage
from app.models.dashboard_ext import (
    AISkill,
    Channel,
    DemoRequest,
    MeetingChannel,
    Notification,
    SchedulerLink,
    TeamMember,
    VoiceAgent,
)
from app.models.media_import import ImportRecord, MeetingMedia
from app.models.meeting import Meeting, MeetingParticipant, MeetingTopic, Participant, Topic
from app.models.security import AuthSession, ConsumedActionProposal, SecurityAuditLog
from app.models.settings import WorkspaceSettings
from app.models.summary import Summary, SummarySection
from app.models.task import ActionItem
from app.models.transcript import TranscriptSegment

__all__ = [
    "AISkill",
    "ActionItem",
    "AuthSession",
    "Channel",
    "ChatConversation",
    "ChatMessage",
    "ConsumedActionProposal",
    "DemoRequest",
    "ImportRecord",
    "Meeting",
    "MeetingChannel",
    "MeetingMedia",
    "MeetingParticipant",
    "MeetingTopic",
    "Notification",
    "Participant",
    "SchedulerLink",
    "SecurityAuditLog",
    "Summary",
    "SummarySection",
    "TeamMember",
    "Topic",
    "TranscriptSegment",
    "VoiceAgent",
    "WorkspaceSettings",
]
