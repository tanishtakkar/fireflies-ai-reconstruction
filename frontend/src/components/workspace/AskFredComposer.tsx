"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUp,
  AtSign,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  Layers,
  Lightbulb,
  Loader2,
  Mic,
  Paperclip,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  chatKeys,
  streamAskFredMessage,
  useAIStatus,
  useChatConversation,
  useConfirmChatAction,
  useCreateChatConversation,
  useDeleteChatConversation,
  type ChatMessageOut,
  type ChatToolTraceOut,
  type ProposedActionOut,
} from "@/hooks/useChatApi";
import { useAISkills } from "@/hooks/useDashboardApi";
import {
  useBackendSettings,
  useImportTranscript,
  useMeetingsList,
  useUpdateBackendSettings,
} from "@/hooks/useMeetingsApi";
import {
  ASKFRED_MEMORY_PREF_KEY,
  formatFileSize,
  parseAskFredPrefs,
} from "@/lib/askfred-connectors";
import { IntegrationIcon } from "./IntegrationIcon";
import { useWorkspace } from "./WorkspaceProvider";

const SUPPORTED_TRANSCRIPT_EXTS = [".txt", ".vtt", ".json"] as const;

const COMPOSER_CONNECTORS = [
  { slug: "gmail", name: "Gmail" },
  { slug: "slack", name: "Slack" },
  { slug: "hubspot", name: "HubSpot" },
  { slug: "notion", name: "Notion" },
] as const;

interface UploadedFileChip {
  name: string;
  size: number;
  status: "uploading" | "ready" | "error";
  meetingId?: string;
  error?: string;
}

interface ActiveToolIndicator {
  call_id: string;
  tool: string;
  label: string;
}

interface AskFredComposerProps {
  /** Notifies DashboardPage whether a live conversation thread is active so empty-state cards hide. */
  onThreadActiveChange?: (active: boolean) => void;
}

export function AskFredComposer({ onThreadActiveChange }: AskFredComposerProps) {
  const qc = useQueryClient();
  const {
    state,
    updateState,
    toggleIntegration,
    activeChatId,
    setActiveChatId,
    setAddConnectorsModalOpen,
  } = useWorkspace();
  const aiStatus = useAIStatus();
  const conversationQuery = useChatConversation(activeChatId);
  const createConversation = useCreateChatConversation();
  const deleteConversation = useDeleteChatConversation();
  const confirmAction = useConfirmChatAction();
  const skillsQuery = useAISkills();
  const meetingsQuery = useMeetingsList({});
  const importTranscript = useImportTranscript();
  const backendSettingsQuery = useBackendSettings();
  const updateBackendSettings = useUpdateBackendSettings();

  const [prompt, setPrompt] = useState("");
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [plusSubPanel, setPlusSubPanel] = useState<"skills" | "context" | null>(null);
  const [connectorsOpen, setConnectorsOpen] = useState(false);
  const [micNotice, setMicNotice] = useState(false);

  // Selected Plus Menu attachments/context
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedMeetingIds, setSelectedMeetingIds] = useState<string[]>([]);
  const [uploadedFile, setUploadedFile] = useState<UploadedFileChip | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);

  const backendPrefs = parseAskFredPrefs(backendSettingsQuery.data?.meeting_prefs);
  const memoryEnabled = backendPrefs.memoryEnabled;
  const connectedSlugs =
    backendSettingsQuery.data?.connected_integrations ?? state.connectedIntegrations;

  // Close popovers on outside click or Escape
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setPlusMenuOpen(false);
        setPlusSubPanel(null);
        setConnectorsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPlusMenuOpen(false);
        setPlusSubPanel(null);
        setConnectorsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const persistConnectorToggle = (slug: string) => {
    toggleIntegration(slug);
    const current = backendSettingsQuery.data;
    if (!current) return;
    const currentList = current.connected_integrations ?? [];
    const exists = currentList.includes(slug);
    const nextConnected = exists
      ? currentList.filter((s) => s !== slug)
      : [...currentList, slug];
    updateBackendSettings.mutate({
      expected_version: current.version,
      connected_integrations: nextConnected,
    });
  };

  const persistMemoryToggle = () => {
    const current = backendSettingsQuery.data;
    if (!current) return;
    updateBackendSettings.mutate({
      expected_version: current.version,
      meeting_prefs: {
        ...current.meeting_prefs,
        [ASKFRED_MEMORY_PREF_KEY]: !memoryEnabled,
      },
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setFileError(null);
    const lower = file.name.toLowerCase();
    const matchedExt = SUPPORTED_TRANSCRIPT_EXTS.find((ext) => lower.endsWith(ext));
    if (!matchedExt) {
      setFileError(
        `Unsupported file "${file.name}". AskFred supports transcript files (${SUPPORTED_TRANSCRIPT_EXTS.join(", ")}) only; images and binary audio/video are not processed.`,
      );
      return;
    }

    const format = matchedExt.slice(1) as "txt" | "vtt" | "json";
    setUploadedFile({ name: file.name, size: file.size, status: "uploading" });
    try {
      const imported = await importTranscript.mutateAsync({
        file,
        format,
        title: file.name.replace(/\.[^.]+$/, ""),
        idempotencyKey: `askfred-${file.name}-${file.size}-${Date.now()}`,
      });
      setUploadedFile({
        name: file.name,
        size: file.size,
        status: "ready",
        meetingId: imported.meeting_id,
      });
      setSelectedMeetingIds((prev) =>
        prev.includes(imported.meeting_id) ? prev : [...prev, imported.meeting_id].slice(0, 5),
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Transcript import failed.";
      setUploadedFile({ name: file.name, size: file.size, status: "error", error: msg });
    }
  };

  const selectedSkill = (skillsQuery.data?.items ?? []).find((s) => s.id === selectedSkillId) ?? null;
  const availableMeetings = meetingsQuery.data?.items ?? [];
  const selectedMeetings = availableMeetings.filter((m) => selectedMeetingIds.includes(m.id));

  // Live streaming state
  const [isStreaming, setIsStreaming] = useState(false);
  const [optimisticUserMsg, setOptimisticUserMsg] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [activeTool, setActiveTool] = useState<ActiveToolIndicator | null>(null);
  const [streamTools, setStreamTools] = useState<ChatToolTraceOut[]>([]);
  const [streamProposals, setStreamProposals] = useState<ProposedActionOut[]>([]);
  const [streamError, setStreamError] = useState<{ code: string; message: string } | null>(null);

  // Message UI actions
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "up" | "down">>({});
  const [handledProposals, setHandledProposals] = useState<Record<string, "confirmed" | "cancelled">>({});
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const persistedMessages: ChatMessageOut[] = conversationQuery.data?.messages ?? [];
  const hasThread = Boolean(activeChatId) || isStreaming || Boolean(optimisticUserMsg);

  useEffect(() => {
    onThreadActiveChange?.(hasThread);
  }, [hasThread, onThreadActiveChange]);

  // Abort active stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [persistedMessages.length, streamedText, activeTool, streamError, optimisticUserMsg]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setPrompt("");
    setMicNotice(false);
    setStreamError(null);
    setStreamedText("");
    setActiveTool(null);
    setStreamTools([]);
    setStreamProposals([]);
    setOptimisticUserMsg(trimmed);
    setIsStreaming(true);

    let targetConversationId = activeChatId;
    try {
      if (!targetConversationId) {
        const created = await createConversation.mutateAsync(undefined);
        targetConversationId = created.id;
        setActiveChatId(created.id);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      await streamAskFredMessage({
        conversationId: targetConversationId,
        content: trimmed,
        skillId: selectedSkillId,
        contextMeetingIds: selectedMeetingIds,
        memoryEnabled,
        signal: controller.signal,
        handlers: {
          onTextDelta: (delta) => {
            setActiveTool(null);
            setStreamedText((prev) => prev + delta);
          },
          onToolStatus: (payload) => {
            setActiveTool(payload);
          },
          onToolResult: (trace) => {
            setActiveTool(null);
            setStreamTools((prev) => [...prev, trace]);
          },
          onConfirmationRequired: (proposal) => {
            setStreamProposals((prev) => [...prev, proposal]);
          },
          onComplete: () => {
            updateState((prev) => ({
              ...prev,
              checklistCompletedIds: prev.checklistCompletedIds.includes("try_askfred")
                ? prev.checklistCompletedIds
                : [...prev.checklistCompletedIds, "try_askfred"],
            }));
          },
          onError: (err) => {
            setStreamError(err);
          },
        },
      });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setStreamError({
          code: "NETWORK_ERROR",
          message: "Unable to reach AskFred streaming API. Ensure the FastAPI backend is running.",
        });
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
      setActiveTool(null);
      setOptimisticUserMsg(null);
      setStreamedText("");
      setStreamTools([]);
      setStreamProposals([]);
      if (targetConversationId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: chatKeys.conversations }),
          qc.invalidateQueries({ queryKey: chatKeys.conversation(targetConversationId) }),
        ]);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(prompt);
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRetryLast = () => {
    const lastUser = [...persistedMessages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      void sendMessage(lastUser.content);
    }
  };

  const handleConfirmProposal = async (proposalKey: string, proposal: ProposedActionOut) => {
    if (!activeChatId) return;
    await confirmAction.mutateAsync({
      conversationId: activeChatId,
      payload: {
        action_type: proposal.action_type,
        arguments: proposal.arguments,
      },
    });
    setHandledProposals((prev) => ({ ...prev, [proposalKey]: "confirmed" }));
  };

  const handleDeleteCurrentChat = async () => {
    if (!activeChatId) return;
    await deleteConversation.mutateAsync(activeChatId);
    setActiveChatId(null);
    setDeleteModalOpen(false);
  };

  const composerForm = (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-[13px] border border-[#262626] bg-[#161616] px-3.5 pb-3 pt-3.5 transition-colors focus-within:border-[#7045EA]/55"
    >
      {/* Hidden file picker for supported transcript formats */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.vtt,.json"
        aria-label="Upload supported transcript file"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      {/* Selected Skill / Context / Uploaded File Chips */}
      {(selectedSkill || selectedMeetings.length > 0 || uploadedFile) && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5 px-1">
          {selectedSkill && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#7045EA]/40 bg-[#1D1734] px-2 py-0.5 text-[11px] font-medium text-violet-200">
              <Zap className="h-3 w-3 text-violet-300" />
              <span>Skill: {selectedSkill.name}</span>
              <button
                type="button"
                onClick={() => setSelectedSkillId(null)}
                aria-label="Remove selected skill"
                className="text-violet-300 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {selectedMeetings.map((m) => (
            <span
              key={m.id}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2C2C30] bg-[#1D1D20] px-2 py-0.5 text-[11px] text-[#E5E5EC]"
            >
              <AtSign className="h-3 w-3 text-[#8E8E98]" />
              <span className="max-w-[180px] truncate">{m.title}</span>
              <button
                type="button"
                onClick={() =>
                  setSelectedMeetingIds((prev) => prev.filter((id) => id !== m.id))
                }
                aria-label={`Remove context ${m.title}`}
                className="text-[#8E8E98] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {uploadedFile && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] ${
                uploadedFile.status === "error"
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                  : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              <FileText className="h-3 w-3" />
              <span className="max-w-[160px] truncate">{uploadedFile.name}</span>
              <span className="opacity-75">({formatFileSize(uploadedFile.size)})</span>
              <span className="font-medium">
                {uploadedFile.status === "uploading"
                  ? "Importing…"
                  : uploadedFile.status === "ready"
                    ? "Imported"
                    : "Failed"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (uploadedFile.meetingId) {
                    setSelectedMeetingIds((prev) =>
                      prev.filter((id) => id !== uploadedFile.meetingId),
                    );
                  }
                  setUploadedFile(null);
                }}
                aria-label="Remove uploaded file"
                className="opacity-80 hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

      <label htmlFor="askfred-input" className="sr-only">
        Ask, find, or tell me what to do next
      </label>
      <textarea
        id="askfred-input"
        rows={2}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void sendMessage(prompt);
          }
        }}
        placeholder="Ask, find, or tell me what to do next"
        className="w-full resize-none bg-transparent px-1 text-[13.5px] leading-relaxed text-[#F2F2F2] placeholder-[#707070] focus:outline-none"
      />

      <div className="mt-2.5 flex items-center justify-between">
        <div ref={controlsRef} className="relative flex items-center gap-1">
          {/* Component 1: AskFred Plus Menu Button */}
          <button
            type="button"
            onClick={() => {
              setPlusMenuOpen((v) => !v);
              setPlusSubPanel(null);
              setConnectorsOpen(false);
            }}
            title="Add skills, files, or meeting context"
            aria-label="AskFred plus menu"
            aria-expanded={plusMenuOpen}
            aria-haspopup="menu"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              plusMenuOpen
                ? "bg-white/10 text-white"
                : "text-[#8A8A8A] hover:bg-white/5 hover:text-[#F2F2F2]"
            }`}
          >
            <Plus className="h-4 w-4" />
          </button>

          {/* Plus Menu Dropdown */}
          {plusMenuOpen && (
            <div
              role="menu"
              aria-label="AskFred attachments and context"
              className={`ff-popover-enter absolute left-0 z-50 w-[236px] rounded-[12px] border border-[#26262A] bg-[#161618] p-1.5 text-[13px] shadow-2xl ${
                hasThread ? "bottom-10" : "top-10"
              }`}
            >
              {plusSubPanel === null ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setPlusSubPanel("skills")}
                    className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[#E5E5EC] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <Zap className="h-4 w-4 text-[#A0A0A8]" />
                      <span>Skills</span>
                    </span>
                    {selectedSkill && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7045EA]" />
                    )}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setPlusMenuOpen(false);
                      setPlusSubPanel(null);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[#E5E5EC] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <Paperclip className="h-4 w-4 text-[#A0A0A8]" />
                    <span>Add files or photos</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setPlusSubPanel("context")}
                    className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[#E5E5EC] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <AtSign className="h-4 w-4 text-[#A0A0A8]" />
                      <span>Add context</span>
                    </span>
                    {selectedMeetingIds.length > 0 && (
                      <span className="rounded bg-[#7045EA]/25 px-1.5 py-0.5 text-[10px] font-medium text-violet-200">
                        {selectedMeetingIds.length}
                      </span>
                    )}
                  </button>
                </>
              ) : plusSubPanel === "skills" ? (
                <div className="p-1">
                  <div className="mb-1.5 flex items-center justify-between px-1.5">
                    <span className="text-[11.5px] font-medium text-[#A0A0A8]">
                      Select AI Skill
                    </span>
                    <button
                      type="button"
                      onClick={() => setPlusSubPanel(null)}
                      className="text-[11px] text-[#8E8E98] hover:text-white"
                    >
                      Back
                    </button>
                  </div>
                  <div className="max-h-52 space-y-0.5 overflow-y-auto">
                    {(skillsQuery.data?.items ?? []).length === 0 ? (
                      <div className="px-2 py-3 text-[11.5px] text-[#7A7A84]">
                        No persisted AI Skills found.
                      </div>
                    ) : (
                      (skillsQuery.data?.items ?? []).map((skill) => {
                        const active = selectedSkillId === skill.id;
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => {
                              setSelectedSkillId(active ? null : skill.id);
                              setPlusMenuOpen(false);
                              setPlusSubPanel(null);
                            }}
                            className={`flex w-full items-center justify-between rounded-[7px] px-2 py-1.5 text-left text-[12px] transition-colors ${
                              active
                                ? "bg-[#1D1734] text-violet-200"
                                : "text-[#D4D4DC] hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            <span className="truncate">{skill.name}</span>
                            {active && <Check className="h-3.5 w-3.5 shrink-0 text-violet-300" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-1">
                  <div className="mb-1.5 flex items-center justify-between px-1.5">
                    <span className="text-[11.5px] font-medium text-[#A0A0A8]">
                      Attach Meeting Context
                    </span>
                    <button
                      type="button"
                      onClick={() => setPlusSubPanel(null)}
                      className="text-[11px] text-[#8E8E98] hover:text-white"
                    >
                      Back
                    </button>
                  </div>
                  <div className="max-h-52 space-y-0.5 overflow-y-auto">
                    {availableMeetings.length === 0 ? (
                      <div className="px-2 py-3 text-[11.5px] text-[#7A7A84]">
                        No persisted meetings available.
                      </div>
                    ) : (
                      availableMeetings.map((m) => {
                        const active = selectedMeetingIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setSelectedMeetingIds((prev) =>
                                prev.includes(m.id)
                                  ? prev.filter((id) => id !== m.id)
                                  : [...prev, m.id].slice(0, 5),
                              );
                            }}
                            className={`flex w-full items-center justify-between rounded-[7px] px-2 py-1.5 text-left text-[12px] transition-colors ${
                              active
                                ? "bg-[#1D1734] text-violet-200"
                                : "text-[#D4D4DC] hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            <span className="truncate">{m.title}</span>
                            {active && <Check className="h-3.5 w-3.5 shrink-0 text-violet-300" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Component 2: AskFred Connector Selector Button */}
          <button
            type="button"
            onClick={() => {
              setConnectorsOpen((v) => !v);
              setPlusMenuOpen(false);
              setPlusSubPanel(null);
            }}
            title="Connectors & Memory"
            aria-label="AskFred connector selector"
            aria-expanded={connectorsOpen}
            aria-haspopup="menu"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              connectorsOpen
                ? "bg-white/10 text-white"
                : "text-[#8A8A8A] hover:bg-white/5 hover:text-[#F2F2F2]"
            }`}
          >
            <Layers className="h-4 w-4" />
          </button>

          {/* Connector Selector Dropdown */}
          {connectorsOpen && (
            <div
              role="menu"
              aria-label="Connectors and memory"
              className={`ff-popover-enter absolute left-0 z-50 w-[264px] rounded-[12px] border border-[#26262A] bg-[#161618] p-1.5 text-[13px] shadow-2xl ${
                hasThread ? "bottom-10" : "top-10"
              }`}
            >
              {/* Web Search (Honest Unavailable State) */}
              <div
                title="Live web search is not configured in this local demonstration backend."
                className="flex items-center justify-between rounded-[8px] px-2.5 py-2 text-[#8E8E98]"
              >
                <span className="flex items-center gap-2.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-sky-500/15 text-sky-400">
                    <Globe className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#C8C8D0]">Web Search</span>
                  <span className="rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 text-[9.5px] text-[#7A7A84]">
                    Off
                  </span>
                </span>
                <button
                  type="button"
                  disabled
                  role="switch"
                  aria-checked={false}
                  aria-label="Web Search unavailable"
                  className="relative inline-flex h-5 w-9 cursor-not-allowed items-center rounded-full bg-[#2A2A30] opacity-55"
                >
                  <span className="inline-block h-3.5 w-3.5 translate-x-1 rounded-full bg-[#8A8A94]" />
                </button>
              </div>

              {/* Demo Connectors: Gmail, Slack, HubSpot, Notion */}
              {COMPOSER_CONNECTORS.map((conn) => {
                const isOn = connectedSlugs.includes(conn.slug);
                return (
                  <div
                    key={conn.slug}
                    className="flex items-center justify-between rounded-[8px] px-2.5 py-2 transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="flex items-center gap-2.5 text-[#E5E5EC]">
                      <span className="inline-flex h-5 w-5 items-center justify-center">
                        <IntegrationIcon slug={conn.slug} className="h-4 w-4" />
                      </span>
                      <span>{conn.name}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      aria-label={`Toggle ${conn.name} demo connector`}
                      onClick={() => persistConnectorToggle(conn.slug)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        isOn ? "bg-[#7045EA]" : "bg-[#2C2C32]"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          isOn ? "translate-x-[18px]" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              <div className="my-1.5 border-t border-[#242428]" />

              {/* Memory Toggle (Persisted in SQLite workspace_settings) */}
              <div className="flex items-center justify-between rounded-[8px] px-2.5 py-2 transition-colors hover:bg-white/[0.05]">
                <div className="flex items-center gap-2.5">
                  <Lightbulb className="h-4 w-4 text-[#A0A0A8]" />
                  <div>
                    <div className="text-[13px] text-[#E5E5EC]">Memory</div>
                    <div className="text-[10px] text-[#7A7A84]">Use prior chat turns</div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={memoryEnabled}
                  aria-label="Toggle conversation memory"
                  onClick={persistMemoryToggle}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    memoryEnabled ? "bg-[#7045EA]" : "bg-[#2C2C32]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                      memoryEnabled ? "translate-x-[18px]" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Add connector (opens Add Connectors modal) */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setConnectorsOpen(false);
                  setAddConnectorsModalOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[#E5E5EC] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Plus className="h-4 w-4 text-[#A0A0A8]" />
                <span>Add connector</span>
              </button>

              {/* Manage connectors (navigates to /integrations) */}
              <Link
                href="/integrations"
                role="menuitem"
                onClick={() => setConnectorsOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[#E5E5EC] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Settings className="h-4 w-4 text-[#A0A0A8]" />
                <span>Manage connectors</span>
              </Link>

              <div className="mt-1 border-t border-[#242428] px-2.5 pt-1.5 pb-1 text-[10px] leading-snug text-[#70707A]">
                Demo connectors (no live OAuth). 12 internal workspace AI tools remain active.
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMicNotice((v) => !v)}
            title="Voice dictation (Demo placeholder)"
            aria-label="Voice input placeholder"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8A8A] transition-colors hover:bg-white/5 hover:text-[#F2F2F2]"
          >
            <Mic className="h-4 w-4" />
          </button>

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop generation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white transition-colors hover:bg-rose-500"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!prompt.trim()}
              aria-label="Send prompt to AskFred"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white transition-colors hover:bg-[#6237DC] disabled:bg-[#2B2446] disabled:text-[#8E82B8]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {fileError && (
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#242424] pt-2 text-[11px] text-rose-300">
          <span>{fileError}</span>
          <button
            type="button"
            onClick={() => setFileError(null)}
            aria-label="Dismiss file error"
            className="text-rose-200 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {micNotice && (
        <p className="mt-2 border-t border-[#242424] pt-2 text-[11px] text-amber-300">
          Voice dictation is a demonstration placeholder—type your message above.
        </p>
      )}
    </form>
  );

  // --- EMPTY STATE (Centered Fireflies Greeting + Composer) ---
  if (!hasThread) {
    return (
      <div id="askfred" className="w-full max-w-[600px]">
        <h1 className="text-center text-[22px] font-medium tracking-[-0.02em] text-[#F2F2F2] sm:text-[24px]">
          How can I help you today?
        </h1>

        {aiStatus.data && !aiStatus.data.configured && (
          <div
            role="status"
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2 text-[12px] text-amber-200"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{aiStatus.data.message}</span>
          </div>
        )}

        <div className="mt-5">{composerForm}</div>
      </div>
    );
  }

  // --- ACTIVE CONVERSATION THREAD STATE ---
  return (
    <div id="askfred" className="flex h-full w-full flex-col overflow-hidden">
      {/* Conversation Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#1E1E1E] px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#7045EA]/20 text-[#A88BFF]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <h1 className="truncate text-[14px] font-medium text-[#F2F2F2]">
            {conversationQuery.data?.conversation.title ?? "New Chat"}
          </h1>
          {aiStatus.data?.model && (
            <span className="hidden rounded bg-[#1A1A1A] px-2 py-0.5 text-[10.5px] text-[#808080] sm:inline">
              {aiStatus.data.model}
            </span>
          )}
        </div>

        {activeChatId && (
          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            aria-label="Delete current conversation"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-[#808080] transition-colors hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Delete chat</span>
          </button>
        )}
      </div>

      {/* Scrollable Messages Thread */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-[720px] space-y-5">
          {persistedMessages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="ff-message-enter flex justify-end">
                  <div className="max-w-[82%] whitespace-pre-wrap rounded-2xl bg-[#19142B] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#F2F2F2]">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isError = msg.status === "error";
            const tools = msg.tools ?? [];
            const proposals = msg.pending_proposals ?? [];

            return (
              <div key={msg.id} className="ff-message-enter flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#222222] bg-[#141414] text-[#A88BFF]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1 space-y-2.5">
                  {/* Tool Activity Badges */}
                  {tools.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {tools.map((t) => (
                        <span
                          key={t.call_id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#262626] bg-[#161616] px-2 py-0.5 text-[11px] text-[#A0A0A0]"
                        >
                          <Wrench className="h-3 w-3 text-[#7045EA]" />
                          <span>{t.summary}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Message Content */}
                  <div
                    className={`whitespace-pre-wrap text-[13.5px] leading-relaxed ${
                      isError
                        ? "rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-200"
                        : "text-[#E5E5E5]"
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Confirmation Cards for Proposed Write Actions */}
                  {proposals.map((prop, idx) => {
                    const key = `${msg.id}-${idx}`;
                    const stateVal = handledProposals[key];
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-[#2C234B] bg-[#19152B] p-3.5 text-xs"
                      >
                        <div className="font-medium text-[#F2F2F2]">
                          Confirmation Required · {prop.action_type.replace("_", " ")}
                        </div>
                        <p className="mt-1 text-[#B5B5B5]">{prop.summary}</p>
                        {stateVal === "confirmed" ? (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirmed and saved to SQLite
                          </div>
                        ) : stateVal === "cancelled" ? (
                          <div className="mt-2.5 text-[#808080]">Cancelled — no changes made.</div>
                        ) : (
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              disabled={confirmAction.isPending}
                              onClick={() => void handleConfirmProposal(key, prop)}
                              className="rounded-lg bg-[#7045EA] px-3 py-1.5 font-medium text-white hover:bg-[#6237DC]"
                            >
                              {confirmAction.isPending ? "Saving..." : "Confirm Action"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHandledProposals((prev) => ({ ...prev, [key]: "cancelled" }))
                              }
                              className="rounded-lg border border-[#2E2E2E] px-3 py-1.5 text-[#D4D4D4] hover:bg-white/5"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Working Action Row: Copy, Retry, Feedback */}
                  {!isError && msg.content && (
                    <div className="flex items-center gap-1 pt-0.5 text-[#707070]">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard) {
                            void navigator.clipboard.writeText(msg.content);
                          }
                          setCopiedId(msg.id);
                          window.setTimeout(() => setCopiedId(null), 1500);
                        }}
                        aria-label="Copy response"
                        className="rounded p-1 hover:bg-white/5 hover:text-[#F2F2F2]"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleRetryLast}
                        aria-label="Retry response"
                        className="rounded p-1 hover:bg-white/5 hover:text-[#F2F2F2]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackMap((prev) => ({ ...prev, [msg.id]: "up" }))
                        }
                        aria-label="Helpful response"
                        className={`rounded p-1 hover:bg-white/5 ${
                          feedbackMap[msg.id] === "up" ? "text-emerald-400" : "hover:text-[#F2F2F2]"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackMap((prev) => ({ ...prev, [msg.id]: "down" }))
                        }
                        aria-label="Unhelpful response"
                        className={`rounded p-1 hover:bg-white/5 ${
                          feedbackMap[msg.id] === "down" ? "text-rose-400" : "hover:text-[#F2F2F2]"
                        }`}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Optimistic User Bubble + Live Streaming Assistant Turn */}
          {optimisticUserMsg && (
            <div className="flex justify-end">
              <div className="max-w-[82%] whitespace-pre-wrap rounded-2xl bg-[#1F1A36] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#F2F2F2]">
                {optimisticUserMsg}
              </div>
            </div>
          )}

          {isStreaming && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#161616] text-[#A88BFF]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                {activeTool && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#262626] bg-[#161616] px-3 py-1.5 text-xs text-[#B5B5B5]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7045EA]" />
                    <span>{activeTool.label}...</span>
                  </div>
                )}

                {streamTools.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {streamTools.map((t) => (
                      <span
                        key={t.call_id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#262626] bg-[#161616] px-2 py-0.5 text-[11px] text-[#A0A0A0]"
                      >
                        <Wrench className="h-3 w-3 text-[#7045EA]" />
                        <span>{t.summary}</span>
                      </span>
                    ))}
                  </div>
                )}

                {streamedText ? (
                  <div className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#E5E5E5]">
                    {streamedText}
                  </div>
                ) : !activeTool ? (
                  <div className="inline-flex items-center gap-2 text-xs text-[#808080]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7045EA]" />
                    <span>Thinking...</span>
                  </div>
                ) : null}

                {streamProposals.length > 0 && (
                  <div className="rounded-xl border border-[#2C234B] bg-[#19152B] p-3 text-xs text-[#D4D4D4]">
                    Staging action confirmation...
                  </div>
                )}
              </div>
            </div>
          )}

          {streamError && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{streamError.code}</span>
              </div>
              <p className="mt-1 leading-relaxed">{streamError.message}</p>
            </div>
          )}

          <div ref={endOfMessagesRef} />
        </div>
      </div>

      {/* Bottom Docked Composer */}
      <div className="shrink-0 border-t border-[#1E1E1E] bg-[#111111] px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-[720px]">{composerForm}</div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete conversation?"
        description="This permanently removes this chat thread and its messages from SQLite."
      >
        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDeleteModalOpen(false)}
            className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteConversation.isPending}
            onClick={() => void handleDeleteCurrentChat()}
            className="rounded-lg bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-500"
          >
            {deleteConversation.isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
