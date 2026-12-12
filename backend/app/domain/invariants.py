from __future__ import annotations

import re

from app.domain.enums import MeetingPlatform, MeetingStatus, TaskPriority, TaskStatus

AVATAR_PALETTE = [
    "#7C4DFF",
    "#E11D8F",
    "#10B981",
    "#3B82F6",
    "#F59E0B",
    "#06B6D4",
    "#EC4899",
    "#8B5CF6",
]


class DomainRuleError(ValueError):
    """Pure domain validation error (mapped to HTTP 422 by the service layer)."""

    def __init__(self, message: str, field: str | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.field = field


def validate_meeting_title(title: str) -> str:
    cleaned = title.strip()
    if not cleaned:
        raise DomainRuleError("Meeting title must not be empty.", field="title")
    if len(cleaned) > 200:
        raise DomainRuleError("Meeting title must be at most 200 characters.", field="title")
    return cleaned


def validate_duration_ms(duration_ms: int) -> int:
    if duration_ms < 0:
        raise DomainRuleError("Meeting duration_ms cannot be negative.", field="duration_ms")
    return duration_ms


def validate_meeting_status(status: str) -> str:
    valid = {s.value for s in MeetingStatus}
    if status not in valid:
        raise DomainRuleError(f"Invalid meeting status '{status}'.", field="status")
    return status


def validate_meeting_platform(platform: str) -> str:
    valid = {p.value for p in MeetingPlatform}
    if platform not in valid:
        raise DomainRuleError(f"Invalid meeting platform '{platform}'.", field="platform")
    return platform


def validate_segment_timing(start_ms: int, end_ms: int) -> tuple[int, int]:
    if start_ms < 0:
        raise DomainRuleError("Segment start_ms cannot be negative.", field="start_ms")
    if end_ms < start_ms:
        raise DomainRuleError("Segment end_ms cannot precede start_ms.", field="end_ms")
    return start_ms, end_ms


def normalize_speaker_label(label: str | None) -> str:
    cleaned = re.sub(r"\s+", " ", (label or "").strip())
    cleaned = cleaned.rstrip(":").strip()
    return cleaned if cleaned else "Unknown Speaker"


def validate_task_title(title: str) -> str:
    cleaned = title.strip()
    if not cleaned:
        raise DomainRuleError("Action item title must not be empty.", field="title")
    return cleaned


def validate_task_status(status: str) -> str:
    valid = {s.value for s in TaskStatus}
    if status not in valid:
        raise DomainRuleError(f"Invalid task status '{status}'.", field="status")
    return status


def validate_task_priority(priority: str) -> str:
    valid = {p.value for p in TaskPriority}
    if priority not in valid:
        raise DomainRuleError(f"Invalid task priority '{priority}'.", field="priority")
    return priority


def slugify_topic(name: str) -> str:
    cleaned = name.strip().lower()
    slug = re.sub(r"[^a-z0-9]+", "-", cleaned).strip("-")
    if not slug:
        raise DomainRuleError("Topic name must contain alphanumeric characters.", field="topics")
    return slug[:80]


def pick_avatar_color(seed_text: str) -> str:
    idx = sum(ord(ch) for ch in seed_text) % len(AVATAR_PALETTE)
    return AVATAR_PALETTE[idx]
