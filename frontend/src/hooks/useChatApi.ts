"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE_URL, apiRequest, getCsrfCookie } from "@/lib/api-client";
import type { components } from "@/lib/api-types.generated";

export type AIStatusOut = components["schemas"]["AIStatusOut"];
export type ChatConversationOut = components["schemas"]["ChatConversationOut"];
export type ChatConversationListOut = components["schemas"]["ChatConversationListOut"];
export type ChatConversationDetailOut = components["schemas"]["ChatConversationDetailOut"];
export type ChatMessageOut = components["schemas"]["ChatMessageOut"];
export type ChatToolTraceOut = components["schemas"]["ChatToolTraceOut"];
export type ProposedActionOut = components["schemas"]["ProposedActionOut"];
export type ConfirmActionRequest = components["schemas"]["ConfirmActionRequest"];
export type ConfirmActionResponse = components["schemas"]["ConfirmActionResponse"];

export const chatKeys = {
  status: ["chat-status"] as const,
  conversations: ["chat-conversations"] as const,
  conversationSearch: (q: string) => ["chat-conversations-search", q] as const,
  conversation: (id: string) => ["chat-conversation", id] as const,
};

export function useAIStatus() {
  return useQuery({
    queryKey: chatKeys.status,
    queryFn: () => apiRequest<AIStatusOut>("/api/v1/chat/status"),
    staleTime: 30_000,
  });
}

export function useChatConversations() {
  return useQuery({
    queryKey: chatKeys.conversations,
    queryFn: () => apiRequest<ChatConversationListOut>("/api/v1/chat/conversations"),
  });
}

export function useSearchChatConversations(query: string, enabled = true) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: chatKeys.conversationSearch(trimmed),
    queryFn: () => {
      const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
      return apiRequest<ChatConversationListOut>(`/api/v1/chat/conversations${qs}`);
    },
    enabled,
  });
}

export function useChatConversation(conversationId: string | null) {
  return useQuery({
    queryKey: conversationId ? chatKeys.conversation(conversationId) : ["chat-conversation", "none"],
    queryFn: () => apiRequest<ChatConversationDetailOut>(`/api/v1/chat/conversations/${conversationId}`),
    enabled: Boolean(conversationId),
  });
}

export function useCreateChatConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) =>
      apiRequest<ChatConversationOut>("/api/v1/chat/conversations", {
        method: "POST",
        body: { title: title ?? null },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: chatKeys.conversations }),
  });
}

export function useRenameChatConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      apiRequest<ChatConversationOut>(`/api/v1/chat/conversations/${id}`, {
        method: "PATCH",
        body: { title },
      }),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: chatKeys.conversations });
      void qc.invalidateQueries({ queryKey: chatKeys.conversation(vars.id) });
    },
  });
}

export function useDeleteChatConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/v1/chat/conversations/${id}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      void qc.invalidateQueries({ queryKey: chatKeys.conversations });
      qc.removeQueries({ queryKey: chatKeys.conversation(id) });
    },
  });
}

export function useConfirmChatAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      payload,
    }: {
      conversationId: string;
      payload: ConfirmActionRequest;
    }) =>
      apiRequest<ConfirmActionResponse>(
        `/api/v1/chat/conversations/${conversationId}/actions/confirm`,
        {
          method: "POST",
          body: payload,
        },
      ),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: chatKeys.conversation(vars.conversationId) });
      void qc.invalidateQueries({ queryKey: ["tasks"] });
      void qc.invalidateQueries({ queryKey: ["meetings"] });
    },
  });
}

export interface StreamHandlers {
  onMessageStart?: (payload: {
    conversation_id: string;
    conversation_title: string;
    user_message_id: string;
    assistant_message_id: string;
    model: string;
  }) => void;
  onTextDelta?: (delta: string) => void;
  onToolStatus?: (payload: { call_id: string; tool: string; label: string }) => void;
  onToolResult?: (payload: ChatToolTraceOut) => void;
  onConfirmationRequired?: (proposal: ProposedActionOut) => void;
  onComplete?: (payload: {
    conversation_id: string;
    conversation_title: string;
    message_id: string;
    content: string;
    model: string;
    status: string;
    tools: ChatToolTraceOut[];
    pending_proposals: ProposedActionOut[];
  }) => void;
  onError?: (payload: { code: string; message: string }) => void;
}

/**
 * Fetch-based Server-Sent Events reader for POST /api/v1/chat/conversations/{id}/messages/stream.
 * Supports true incremental token-by-token streaming and AbortController cancellation.
 */
export async function streamAskFredMessage(params: {
  conversationId: string;
  content: string;
  skillId?: string | null;
  contextMeetingIds?: string[];
  memoryEnabled?: boolean;
  signal: AbortSignal;
  handlers: StreamHandlers;
}): Promise<void> {
  const csrf = getCsrfCookie();
  const activeLocale =
    typeof document !== "undefined" ? document.documentElement.lang || "en" : "en";
  const res = await fetch(
    `${API_BASE_URL}/api/v1/chat/conversations/${params.conversationId}/messages/stream`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        "Accept-Language": activeLocale,
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      },
      body: JSON.stringify({
        content: params.content,
        skill_id: params.skillId ?? null,
        context_meeting_ids: params.contextMeetingIds ?? [],
        memory_enabled: params.memoryEnabled ?? true,
        locale: activeLocale,
      }),
      signal: params.signal,
    },
  );

  if (!res.ok || !res.body) {
    params.handlers.onError?.({
      code: "HTTP_ERROR",
      message: `AskFred stream request failed (HTTP ${res.status}).`,
    });
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const dispatchBlock = (block: string) => {
    let eventName = "";
    const dataLines: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (!eventName || dataLines.length === 0) return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
    } catch {
      return;
    }

    switch (eventName) {
      case "message_start":
        params.handlers.onMessageStart?.(
          parsed as Parameters<NonNullable<StreamHandlers["onMessageStart"]>>[0],
        );
        break;
      case "text_delta":
        if (typeof parsed.delta === "string") {
          params.handlers.onTextDelta?.(parsed.delta);
        }
        break;
      case "tool_status":
        params.handlers.onToolStatus?.(
          parsed as Parameters<NonNullable<StreamHandlers["onToolStatus"]>>[0],
        );
        break;
      case "tool_result":
        params.handlers.onToolResult?.(parsed as unknown as ChatToolTraceOut);
        break;
      case "confirmation_required":
        params.handlers.onConfirmationRequired?.(parsed as unknown as ProposedActionOut);
        break;
      case "message_complete":
        params.handlers.onComplete?.(
          parsed as Parameters<NonNullable<StreamHandlers["onComplete"]>>[0],
        );
        break;
      case "error":
        params.handlers.onError?.({
          code: String(parsed.code ?? "AI_ERROR"),
          message: String(parsed.message ?? "AI request failed."),
        });
        break;
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        if (part.trim()) dispatchBlock(part);
      }
    }
    if (buffer.trim()) {
      dispatchBlock(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}
