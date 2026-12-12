"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { components } from "@/lib/api-types.generated";

export type ChannelOut = components["schemas"]["ChannelOut"];
export type ChannelListOut = components["schemas"]["ChannelListOut"];
export type ChannelCreate = components["schemas"]["ChannelCreate"];
export type ChannelUpdate = components["schemas"]["ChannelUpdate"];

export type AISkillPreviewRequest = components["schemas"]["AISkillPreviewRequest"];
export type AISkillPreviewResponse = components["schemas"]["AISkillPreviewResponse"];

export type VoiceAgentChatRequest = components["schemas"]["VoiceAgentChatRequest"];
export type VoiceAgentChatResponse = components["schemas"]["VoiceAgentChatResponse"];
export type VoiceAgentDraftOut = components["schemas"]["VoiceAgentDraftOut"];

export type EmailAssistantChatRequest = components["schemas"]["EmailAssistantChatRequest"];
export type EmailAssistantChatResponse = components["schemas"]["EmailAssistantChatResponse"];

export type DemoRequestCreate = components["schemas"]["DemoRequestCreate"];
export type DemoRequestOut = components["schemas"]["DemoRequestOut"];

export const compare3Keys = {
  channels: (q?: string) => ["channels", q ?? ""] as const,
};

// --- Persistent Channels ---
export function useChannels(q?: string) {
  const trimmed = (q ?? "").trim();
  const suffix = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
  return useQuery({
    queryKey: compare3Keys.channels(trimmed),
    queryFn: () => apiRequest<ChannelListOut>(`/api/v1/channels${suffix}`),
  });
}

export function useCreateChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChannelCreate) =>
      apiRequest<ChannelOut>("/api/v1/channels", { method: "POST", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["channels"] }),
  });
}

export function useUpdateChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ChannelUpdate }) =>
      apiRequest<ChannelOut>(`/api/v1/channels/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["channels"] }),
  });
}

export function useDeleteChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/api/v1/channels/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["channels"] }),
  });
}

export function useAddMeetingToChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, meetingId }: { channelId: string; meetingId: string }) =>
      apiRequest<ChannelOut>(`/api/v1/channels/${channelId}/meetings/${meetingId}`, {
        method: "POST",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["channels"] }),
  });
}

export function useRemoveMeetingFromChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, meetingId }: { channelId: string; meetingId: string }) =>
      apiRequest<ChannelOut>(`/api/v1/channels/${channelId}/meetings/${meetingId}`, {
        method: "DELETE",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["channels"] }),
  });
}

// --- AI Skills Preview ---
export function usePreviewAISkill() {
  return useMutation({
    mutationFn: (payload: AISkillPreviewRequest) =>
      apiRequest<AISkillPreviewResponse>("/api/v1/ai-skills/preview", {
        method: "POST",
        body: payload,
      }),
  });
}

// --- Voice Agent Conversational Builder ---
export function useVoiceAgentChat() {
  return useMutation({
    mutationFn: (payload: VoiceAgentChatRequest) =>
      apiRequest<VoiceAgentChatResponse>("/api/v1/voice-agents/chat", {
        method: "POST",
        body: payload,
      }),
  });
}

// --- Email Assistant Conversational AI ---
export function useEmailAssistantChat() {
  return useMutation({
    mutationFn: (payload: EmailAssistantChatRequest) =>
      apiRequest<EmailAssistantChatResponse>("/api/v1/email-assistant/chat", {
        method: "POST",
        body: payload,
      }),
  });
}

// --- Local Demo Requests ---
export function useSubmitDemoRequest() {
  return useMutation({
    mutationFn: (payload: DemoRequestCreate) =>
      apiRequest<DemoRequestOut>("/api/v1/demo-requests", {
        method: "POST",
        body: payload,
      }),
  });
}
