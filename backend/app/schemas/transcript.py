from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class TranscriptSegmentOut(BaseModel):
    id: str
    meeting_id: str
    participant_id: str | None = None
    speaker_label: str
    sequence_index: int
    start_ms: int
    end_ms: int
    has_source_timestamps: bool
    text: str
    confidence: float | None = None
    is_edited: bool
    version: int
    updated_at: datetime


class TranscriptResponseOut(BaseModel):
    meeting_id: str
    total_segments: int
    has_source_timestamps: bool
    segments: list[TranscriptSegmentOut]


class SegmentPatchItem(BaseModel):
    id: str
    expected_version: int = Field(ge=1)
    speaker_label: str | None = Field(default=None, min_length=1, max_length=160)
    text: str | None = Field(default=None, min_length=1)
    start_ms: int | None = Field(default=None, ge=0)
    end_ms: int | None = Field(default=None, ge=0)


class TranscriptBatchPatchRequest(BaseModel):
    segments: list[SegmentPatchItem] = Field(min_length=1)
