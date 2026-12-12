import type { components } from "./api-types.generated";

/**
 * Ergonomic type aliases re-exported directly from the OpenAPI-generated schema.
 * Never hand-duplicate backend DTOs here; run `npm run generate:types` after schema updates.
 */
export type HealthResponse = components["schemas"]["HealthResponse"];
export type ReadinessResponse = components["schemas"]["ReadinessResponse"];
export type SqlitePragmas = components["schemas"]["SqlitePragmas"];
export type ErrorEnvelope = components["schemas"]["ErrorEnvelope"];
export type ErrorBody = components["schemas"]["ErrorBody"];
export type ErrorDetail = components["schemas"]["ErrorDetail"];

export type MeetingPlatform = components["schemas"]["MeetingPlatform"];
export type MeetingStatus = components["schemas"]["MeetingStatus"];
export type ParticipantInput = components["schemas"]["ParticipantInput"];
export type ParticipantOut = components["schemas"]["ParticipantOut"];
export type TopicOut = components["schemas"]["TopicOut"];
export type SpeakerStatOut = components["schemas"]["SpeakerStatOut"];
export type TranscriptAnalyticsOut = components["schemas"]["TranscriptAnalyticsOut"];
export type MeetingCreateRequest = components["schemas"]["MeetingCreateRequest"];
export type MeetingUpdateRequest = components["schemas"]["MeetingUpdateRequest"];
export type MeetingListItemOut = components["schemas"]["MeetingListItemOut"];
export type PaginatedMeetingsOut = components["schemas"]["PaginatedMeetingsOut"];
export type MeetingDetailOut = components["schemas"]["MeetingDetailOut"];

export type TranscriptSegmentOut = components["schemas"]["TranscriptSegmentOut"];
export type TranscriptResponseOut = components["schemas"]["TranscriptResponseOut"];
export type SegmentPatchItem = components["schemas"]["SegmentPatchItem"];
export type TranscriptBatchPatchRequest = components["schemas"]["TranscriptBatchPatchRequest"];

export type SectionType = components["schemas"]["SectionType"];
export type SummarySectionIn = components["schemas"]["SummarySectionIn"];
export type SummarySectionOut = components["schemas"]["SummarySectionOut"];
export type SummaryOut = components["schemas"]["SummaryOut"];
export type SummaryUpdateRequest = components["schemas"]["SummaryUpdateRequest"];

export type TaskStatus = components["schemas"]["TaskStatus"];
export type TaskPriority = components["schemas"]["TaskPriority"];
export type ActionItemCreateRequest = components["schemas"]["ActionItemCreateRequest"];
export type ActionItemUpdateRequest = components["schemas"]["ActionItemUpdateRequest"];
export type ActionItemOut = components["schemas"]["ActionItemOut"];

export type SearchHitOut = components["schemas"]["SearchHitOut"];
export type SearchResponseOut = components["schemas"]["SearchResponseOut"];
export type ImportTranscriptOut = components["schemas"]["ImportTranscriptOut"];

export type WorkspaceSettingsOut = components["schemas"]["WorkspaceSettingsOut"];
export type WorkspaceSettingsUpdateRequest = components["schemas"]["WorkspaceSettingsUpdateRequest"];
