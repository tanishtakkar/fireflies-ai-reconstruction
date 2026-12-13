import type {
  ActionItemCreateRequest,
  ActionItemOut,
  ActionItemUpdateRequest,
  ErrorEnvelope,
  HealthResponse,
  ImportTranscriptOut,
  MeetingCreateRequest,
  MeetingDetailOut,
  MeetingUpdateRequest,
  PaginatedMeetingsOut,
  ReadinessResponse,
  SearchResponseOut,
  SummaryOut,
  SummaryUpdateRequest,
  TranscriptBatchPatchRequest,
  TranscriptResponseOut,
  WorkspaceSettingsOut,
  WorkspaceSettingsUpdateRequest,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ?? "";

export function getCsrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("ff_csrf="));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;
  readonly details: ErrorEnvelope["error"]["details"];

  constructor(params: {
    status: number;
    code: string;
    message: string;
    requestId?: string | null;
    details?: ErrorEnvelope["error"]["details"];
  }) {
    super(params.message);
    this.name = "ApiClientError";
    this.status = params.status;
    this.code = params.code;
    this.requestId = params.requestId ?? null;
    this.details = params.details ?? [];
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  idempotencyKey?: string;
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const { body, idempotencyKey, headers, ...rest } = options;
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Accept-Language") && typeof document !== "undefined" && document.documentElement.lang) {
    mergedHeaders.set("Accept-Language", document.documentElement.lang);
  }
  if (!(body instanceof FormData) && body !== undefined && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (idempotencyKey) {
    mergedHeaders.set("Idempotency-Key", idempotencyKey);
  }

  const method = (rest.method ?? "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !mergedHeaders.has("X-CSRF-Token")) {
    const csrf = getCsrfCookie();
    if (csrf) {
      mergedHeaders.set("X-CSRF-Token", csrf);
    }
  }

  const response = await fetch(url, {
    ...rest,
    credentials: "include",
    headers: mergedHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  if (!response.ok) {
    const requestId = response.headers.get("X-Request-ID");
    let parsed: ErrorEnvelope | null = null;
    try {
      parsed = (await response.json()) as ErrorEnvelope;
    } catch {
      parsed = null;
    }

    throw new ApiClientError({
      status: response.status,
      code: parsed?.error?.code ?? "HTTP_ERROR",
      message: parsed?.error?.message ?? `Request failed with status ${response.status}`,
      requestId: parsed?.error?.request_id ?? requestId,
      details: parsed?.error?.details ?? [],
    });
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export interface SessionPrincipal {
  authenticated: boolean;
  session_id: string;
  user_email: string;
  display_name: string;
  role: string;
  workspace_id: string;
  auth_mode: string;
  csrf_token: string;
}

export const authApi = {
  demoLogin: (payload: { email?: string; display_name?: string; provider?: string }) =>
    apiRequest<SessionPrincipal>("/api/v1/auth/demo-login", {
      method: "POST",
      body: payload,
    }),
  getSession: () => apiRequest<SessionPrincipal>("/api/v1/auth/session"),
  logout: () =>
    apiRequest<void>("/api/v1/auth/logout", {
      method: "POST",
    }),
};

export const systemApi = {
  getHealth: () => apiRequest<HealthResponse>("/api/v1/health"),
  getReadiness: () => apiRequest<ReadinessResponse>("/api/v1/ready"),
};

export interface ListMeetingsParams {
  q?: string;
  status?: string;
  platform?: string;
  topic?: string;
  participant_id?: string;
  date_from?: string;
  date_to?: string;
  sort?: "started_at_desc" | "started_at_asc" | "title_asc" | "title_desc" | "duration_desc";
  page?: number;
  page_size?: number;
}

export const meetingsApi = {
  list: (params: ListMeetingsParams = {}) =>
    apiRequest<PaginatedMeetingsOut>(
      `/api/v1/meetings${buildQuery(params as Record<string, string | number | undefined>)}`,
    ),
  get: (id: string) => apiRequest<MeetingDetailOut>(`/api/v1/meetings/${encodeURIComponent(id)}`),
  create: (body: MeetingCreateRequest) =>
    apiRequest<MeetingDetailOut>("/api/v1/meetings", { method: "POST", body }),
  update: (id: string, body: MeetingUpdateRequest) =>
    apiRequest<MeetingDetailOut>(`/api/v1/meetings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),
  delete: (id: string) =>
    apiRequest<void>(`/api/v1/meetings/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export const transcriptsApi = {
  get: (meetingId: string, params: { q?: string; speaker?: string } = {}) =>
    apiRequest<TranscriptResponseOut>(
      `/api/v1/meetings/${encodeURIComponent(meetingId)}/transcript${buildQuery(params)}`,
    ),
  patch: (meetingId: string, body: TranscriptBatchPatchRequest) =>
    apiRequest<TranscriptResponseOut>(
      `/api/v1/meetings/${encodeURIComponent(meetingId)}/transcript`,
      { method: "PATCH", body },
    ),
};

export const summariesApi = {
  get: (meetingId: string) =>
    apiRequest<SummaryOut>(`/api/v1/meetings/${encodeURIComponent(meetingId)}/summary`),
  update: (meetingId: string, body: SummaryUpdateRequest) =>
    apiRequest<SummaryOut>(`/api/v1/meetings/${encodeURIComponent(meetingId)}/summary`, {
      method: "PATCH",
      body,
    }),
  generate: (meetingId: string) =>
    apiRequest<SummaryOut>(`/api/v1/meetings/${encodeURIComponent(meetingId)}/summary/generate`, {
      method: "POST",
    }),
};

export const tasksApi = {
  listAll: (params: { meeting_id?: string; status?: string; priority?: string; q?: string } = {}) =>
    apiRequest<ActionItemOut[]>(`/api/v1/tasks${buildQuery(params)}`),
  listForMeeting: (meetingId: string, params: { status?: string; priority?: string } = {}) =>
    apiRequest<ActionItemOut[]>(
      `/api/v1/meetings/${encodeURIComponent(meetingId)}/tasks${buildQuery(params)}`,
    ),
  create: (meetingId: string, body: ActionItemCreateRequest) =>
    apiRequest<ActionItemOut>(`/api/v1/meetings/${encodeURIComponent(meetingId)}/tasks`, {
      method: "POST",
      body,
    }),
  update: (taskId: string, body: ActionItemUpdateRequest) =>
    apiRequest<ActionItemOut>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body,
    }),
  delete: (taskId: string) =>
    apiRequest<void>(`/api/v1/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE" }),
};

export const searchApi = {
  search: (q: string, scope: "all" | "meetings" | "transcripts" | "summaries" | "tasks" = "all", limit = 25) =>
    apiRequest<SearchResponseOut>(`/api/v1/search${buildQuery({ q, scope, limit })}`),
};

export const importsApi = {
  importTranscript: (params: {
    file?: File;
    rawContent?: string;
    format: "txt" | "vtt" | "json";
    title?: string;
    platform?: string;
    idempotencyKey: string;
  }) => {
    const formData = new FormData();
    if (params.file) {
      formData.append("file", params.file);
    } else if (params.rawContent !== undefined) {
      formData.append("raw_content", params.rawContent);
    }
    formData.append("format", params.format);
    if (params.title?.trim()) {
      formData.append("title", params.title.trim());
    }
    if (params.platform) {
      formData.append("platform", params.platform);
    }
    return apiRequest<ImportTranscriptOut>("/api/v1/import/transcript", {
      method: "POST",
      body: formData,
      idempotencyKey: params.idempotencyKey,
    });
  },
};

export const exportsApi = {
  async download(meetingId: string, format: "md" | "txt" | "vtt" | "json"): Promise<{ filename: string }> {
    const url = `${API_BASE_URL}/api/v1/meetings/${encodeURIComponent(meetingId)}/export?format=${format}`;
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) {
      const requestId = response.headers.get("X-Request-ID");
      let parsed: ErrorEnvelope | null = null;
      try {
        parsed = (await response.json()) as ErrorEnvelope;
      } catch {
        parsed = null;
      }
      throw new ApiClientError({
        status: response.status,
        code: parsed?.error?.code ?? "EXPORT_ERROR",
        message: parsed?.error?.message ?? `Export failed with status ${response.status}`,
        requestId: parsed?.error?.request_id ?? requestId,
        details: parsed?.error?.details ?? [],
      });
    }

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") ?? "";
    const match = /filename="([^"]+)"/.exec(disposition);
    const filename = match?.[1] ?? `meeting.${format}`;

    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(blobUrl);
    return { filename };
  },
};

export const settingsApi = {
  get: () => apiRequest<WorkspaceSettingsOut>("/api/v1/settings"),
  update: (body: WorkspaceSettingsUpdateRequest) =>
    apiRequest<WorkspaceSettingsOut>("/api/v1/settings", { method: "PATCH", body }),
};
