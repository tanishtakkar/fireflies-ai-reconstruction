"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  importsApi,
  meetingsApi,
  searchApi,
  settingsApi,
  summariesApi,
  tasksApi,
  transcriptsApi,
  type ListMeetingsParams,
} from "@/lib/api-client";
import type {
  ActionItemCreateRequest,
  ActionItemUpdateRequest,
  MeetingCreateRequest,
  MeetingUpdateRequest,
  SummaryUpdateRequest,
  TranscriptBatchPatchRequest,
  WorkspaceSettingsUpdateRequest,
} from "@/lib/types";

export const queryKeys = {
  meetings: (params?: ListMeetingsParams) => ["meetings", params ?? {}] as const,
  meetingDetail: (id: string) => ["meeting", id] as const,
  transcript: (id: string) => ["meeting", id, "transcript"] as const,
  summary: (id: string) => ["meeting", id, "summary"] as const,
  meetingTasks: (id: string) => ["meeting", id, "tasks"] as const,
  allTasks: (params?: Record<string, string | undefined>) => ["tasks", params ?? {}] as const,
  search: (q: string, scope: string) => ["search", q, scope] as const,
  settings: () => ["settings"] as const,
};

export function useMeetingsList(params: ListMeetingsParams = {}) {
  return useQuery({
    queryKey: queryKeys.meetings(params),
    queryFn: () => meetingsApi.list(params),
  });
}

export function useMeetingDetail(meetingId: string) {
  return useQuery({
    queryKey: queryKeys.meetingDetail(meetingId),
    queryFn: () => meetingsApi.get(meetingId),
    enabled: Boolean(meetingId),
  });
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MeetingCreateRequest) => meetingsApi.create(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useUpdateMeeting(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MeetingUpdateRequest) => meetingsApi.update(meetingId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.meetingDetail(meetingId) });
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useDeleteMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (meetingId: string) => meetingsApi.delete(meetingId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["meetings"] });
      void qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useMeetingTranscript(meetingId: string) {
  return useQuery({
    queryKey: queryKeys.transcript(meetingId),
    queryFn: () => transcriptsApi.get(meetingId),
    enabled: Boolean(meetingId),
  });
}

export function usePatchTranscript(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TranscriptBatchPatchRequest) => transcriptsApi.patch(meetingId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.transcript(meetingId) });
      void qc.invalidateQueries({ queryKey: queryKeys.meetingDetail(meetingId) });
    },
  });
}

export function useMeetingSummary(meetingId: string) {
  return useQuery({
    queryKey: queryKeys.summary(meetingId),
    queryFn: () => summariesApi.get(meetingId),
    enabled: Boolean(meetingId),
  });
}

export function useUpdateSummary(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SummaryUpdateRequest) => summariesApi.update(meetingId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.summary(meetingId) });
    },
  });
}

export function useGenerateSummary(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => summariesApi.generate(meetingId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.summary(meetingId) });
    },
  });
}

export function useMeetingTasks(meetingId: string) {
  return useQuery({
    queryKey: queryKeys.meetingTasks(meetingId),
    queryFn: () => tasksApi.listForMeeting(meetingId),
    enabled: Boolean(meetingId),
  });
}

export function useAllTasks(params: { status?: string; priority?: string; q?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.allTasks(params),
    queryFn: () => tasksApi.listAll(params),
  });
}

export function useCreateTask(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ActionItemCreateRequest) => tasksApi.create(meetingId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.meetingTasks(meetingId) });
      void qc.invalidateQueries({ queryKey: queryKeys.meetingDetail(meetingId) });
      void qc.invalidateQueries({ queryKey: ["tasks"] });
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useUpdateTask(meetingId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, body }: { taskId: string; body: ActionItemUpdateRequest }) =>
      tasksApi.update(taskId, body),
    onSuccess: () => {
      if (meetingId) {
        void qc.invalidateQueries({ queryKey: queryKeys.meetingTasks(meetingId) });
        void qc.invalidateQueries({ queryKey: queryKeys.meetingDetail(meetingId) });
      }
      void qc.invalidateQueries({ queryKey: ["tasks"] });
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useDeleteTask(meetingId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => tasksApi.delete(taskId),
    onSuccess: () => {
      if (meetingId) {
        void qc.invalidateQueries({ queryKey: queryKeys.meetingTasks(meetingId) });
        void qc.invalidateQueries({ queryKey: queryKeys.meetingDetail(meetingId) });
      }
      void qc.invalidateQueries({ queryKey: ["tasks"] });
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useWorkspaceSearch(
  query: string,
  scope: "all" | "meetings" | "transcripts" | "summaries" | "tasks" = "all",
  enabled = true,
) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: queryKeys.search(trimmed, scope),
    queryFn: () => searchApi.search(trimmed, scope, 25),
    enabled: enabled && trimmed.length >= 1,
    staleTime: 10_000,
  });
}

export function useImportTranscript() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: importsApi.importTranscript,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export function useBackendSettings() {
  return useQuery({
    queryKey: queryKeys.settings(),
    queryFn: () => settingsApi.get(),
  });
}

export function useUpdateBackendSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: WorkspaceSettingsUpdateRequest) => settingsApi.update(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.settings() });
    },
  });
}
