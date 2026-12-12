from __future__ import annotations

from enum import StrEnum


class MeetingStatus(StrEnum):
    SCHEDULED = "scheduled"
    PROCESSING = "processing"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class MeetingPlatform(StrEnum):
    ZOOM = "zoom"
    GOOGLE_MEET = "google_meet"
    MS_TEAMS = "ms_teams"
    UPLOAD = "upload"
    MANUAL = "manual"


class SectionType(StrEnum):
    KEY_POINTS = "key_points"
    CHAPTER = "chapter"
    DECISION = "decision"
    QUESTION = "question"


class TaskStatus(StrEnum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class TaskPriority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class ImportFormat(StrEnum):
    TXT = "txt"
    VTT = "vtt"
    JSON = "json"


class ExportFormat(StrEnum):
    MD = "md"
    TXT = "txt"
    VTT = "vtt"
    JSON = "json"
