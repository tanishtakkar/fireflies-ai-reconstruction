"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { components } from "@/lib/api-types.generated";

export type AISkillOut = components["schemas"]["AISkillOut"];
export type AISkillCreate = components["schemas"]["AISkillCreate"];
export type AISkillUpdate = components["schemas"]["AISkillUpdate"];
export type AISkillListOut = components["schemas"]["AISkillListOut"];
export type AISkillRunResult = components["schemas"]["AISkillRunResult"];

export type VoiceAgentOut = components["schemas"]["VoiceAgentOut"];
export type VoiceAgentCreate = components["schemas"]["VoiceAgentCreate"];
export type VoiceAgentUpdate = components["schemas"]["VoiceAgentUpdate"];
export type VoiceAgentListOut = components["schemas"]["VoiceAgentListOut"];

export type SchedulerLinkOut = components["schemas"]["SchedulerLinkOut"];
export type SchedulerLinkCreate = components["schemas"]["SchedulerLinkCreate"];
export type SchedulerLinkUpdate = components["schemas"]["SchedulerLinkUpdate"];
export type SchedulerLinkListOut = components["schemas"]["SchedulerLinkListOut"];

export type TeamMemberOut = components["schemas"]["TeamMemberOut"];
export type TeamMemberCreate = components["schemas"]["TeamMemberCreate"];
export type TeamMemberUpdate = components["schemas"]["TeamMemberUpdate"];
export type TeamMemberListOut = components["schemas"]["TeamMemberListOut"];

export type NotificationOut = components["schemas"]["NotificationOut"];
export type NotificationListOut = components["schemas"]["NotificationListOut"];

export type DailyBriefOut = components["schemas"]["DailyBriefOut"];
export type MeetingPrepOut = components["schemas"]["MeetingPrepOut"];
export type AnalyticsOverviewOut = components["schemas"]["AnalyticsOverviewOut"];

export const dashboardKeys = {
  aiSkills: (category?: string, enabledOnly?: boolean, q?: string) =>
    ["ai-skills", category ?? "all", Boolean(enabledOnly), q ?? ""] as const,
  voiceAgents: (scope?: string) => ["voice-agents", scope ?? "all"] as const,
  schedulerLinks: ["scheduler-links"] as const,
  teamMembers: ["team-members"] as const,
  notifications: (category?: string, unreadOnly?: boolean) =>
    ["notifications", category ?? "all", Boolean(unreadOnly)] as const,
  dailyBrief: ["daily-brief"] as const,
  meetingPrep: ["meeting-prep"] as const,
  analyticsOverview: ["analytics-overview"] as const,
};

// --- AI Skills ---
export function useAISkills(params?: { category?: string; enabledOnly?: boolean; q?: string }) {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== "All") qs.set("category", params.category);
  if (params?.enabledOnly) qs.set("enabled_only", "true");
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return useQuery({
    queryKey: dashboardKeys.aiSkills(params?.category, params?.enabledOnly, params?.q),
    queryFn: () => apiRequest<AISkillListOut>(`/api/v1/ai-skills${suffix}`),
  });
}

export function useCreateAISkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AISkillCreate) =>
      apiRequest<AISkillOut>("/api/v1/ai-skills", { method: "POST", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai-skills"] }),
  });
}

export function useUpdateAISkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AISkillUpdate }) =>
      apiRequest<AISkillOut>(`/api/v1/ai-skills/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai-skills"] }),
  });
}

export function useDeleteAISkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/ai-skills/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai-skills"] }),
  });
}

export function useRunAISkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, meetingId }: { id: string; meetingId: string }) =>
      apiRequest<AISkillRunResult>(`/api/v1/ai-skills/${id}/run`, {
        method: "POST",
        body: { meeting_id: meetingId },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ai-skills"] }),
  });
}

// --- Voice Agents ---
export function useVoiceAgents(scope?: "my" | "team") {
  const suffix = scope ? `?scope=${scope}` : "";
  return useQuery({
    queryKey: dashboardKeys.voiceAgents(scope),
    queryFn: () => apiRequest<VoiceAgentListOut>(`/api/v1/voice-agents${suffix}`),
  });
}

export function useCreateVoiceAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: VoiceAgentCreate) =>
      apiRequest<VoiceAgentOut>("/api/v1/voice-agents", { method: "POST", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voice-agents"] }),
  });
}

export function useUpdateVoiceAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: VoiceAgentUpdate }) =>
      apiRequest<VoiceAgentOut>(`/api/v1/voice-agents/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voice-agents"] }),
  });
}

export function useDeleteVoiceAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/voice-agents/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voice-agents"] }),
  });
}

// --- Scheduler Links ---
export function useSchedulerLinks() {
  return useQuery({
    queryKey: dashboardKeys.schedulerLinks,
    queryFn: () => apiRequest<SchedulerLinkListOut>("/api/v1/scheduler-links"),
  });
}

export function useCreateSchedulerLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SchedulerLinkCreate) =>
      apiRequest<SchedulerLinkOut>("/api/v1/scheduler-links", { method: "POST", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.schedulerLinks }),
  });
}

export function useUpdateSchedulerLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SchedulerLinkUpdate }) =>
      apiRequest<SchedulerLinkOut>(`/api/v1/scheduler-links/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.schedulerLinks }),
  });
}

export function useDeleteSchedulerLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/scheduler-links/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.schedulerLinks }),
  });
}

// --- Team Members ---
export function useTeamMembers() {
  return useQuery({
    queryKey: dashboardKeys.teamMembers,
    queryFn: () => apiRequest<TeamMemberListOut>("/api/v1/team/members"),
  });
}

export function useInviteTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: TeamMemberCreate) =>
      apiRequest<TeamMemberOut>("/api/v1/team/members", { method: "POST", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.teamMembers }),
  });
}

export function useUpdateTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TeamMemberUpdate }) =>
      apiRequest<TeamMemberOut>(`/api/v1/team/members/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.teamMembers }),
  });
}

export function useDeleteTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/team/members/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.teamMembers }),
  });
}

// --- Notifications ---
export function useNotifications(params?: { category?: string; unreadOnly?: boolean }) {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== "all") qs.set("category", params.category);
  if (params?.unreadOnly) qs.set("unread_only", "true");
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return useQuery({
    queryKey: dashboardKeys.notifications(params?.category, params?.unreadOnly),
    queryFn: () => apiRequest<NotificationListOut>(`/api/v1/notifications${suffix}`),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isRead }: { id: string; isRead: boolean }) =>
      apiRequest<NotificationOut>(`/api/v1/notifications/${id}`, {
        method: "PATCH",
        body: { is_read: isRead },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<NotificationListOut>("/api/v1/notifications/read-all", { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/notifications/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

// --- Grounded Briefs & Analytics ---
export function useDailyBrief() {
  return useQuery({
    queryKey: dashboardKeys.dailyBrief,
    queryFn: () => apiRequest<DailyBriefOut>("/api/v1/briefs/daily"),
  });
}

export function useMeetingPrep() {
  return useQuery({
    queryKey: dashboardKeys.meetingPrep,
    queryFn: () => apiRequest<MeetingPrepOut>("/api/v1/briefs/meeting-prep"),
  });
}

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: dashboardKeys.analyticsOverview,
    queryFn: () => apiRequest<AnalyticsOverviewOut>("/api/v1/analytics/overview"),
  });
}
