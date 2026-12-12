"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  Loader2,
  Mic,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Wrench,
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
import { useWorkspace } from "./WorkspaceProvider";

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
  const { updateState, activeChatId, setActiveChatId } = useWorkspace();
  const aiStatus = useAIStatus();
  const conversationQuery = useChatConversation(activeChatId);
  const createConversation = useCreateChatConversation();
  const deleteConversation = useDeleteChatConversation();
  const confirmAction = useConfirmChatAction();

  const [prompt, setPrompt] = useState("");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [micNotice, setMicNotice] = useState(false);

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
        <div className="relative flex items-center gap-1">
          <Link
            href="/meetings/import"
            title="Import transcript"
            aria-label="Import transcript"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8A8A] transition-colors hover:bg-white/5 hover:text-[#F2F2F2]"
          >
            <Plus className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setToolsOpen((v) => !v)}
            title="AskFred workspace tools"
            aria-label="AskFred workspace tools"
            aria-expanded={toolsOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8A8A] transition-colors hover:bg-white/5 hover:text-[#F2F2F2]"
          >
            <Layers className="h-4 w-4" />
          </button>

          {toolsOpen && (
            <div className="absolute bottom-10 left-0 z-40 w-64 rounded-xl border border-[#262626] bg-[#161616] p-3 text-xs shadow-2xl">
              <div className="font-medium text-[#F2F2F2]">AskFred Tools (12 Allow-Listed)</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A0A0A0]">
                Meetings, transcripts, summaries, chapters, tasks (with write confirmation), Daily
                Brief, Meeting Prep, and Analytics.
              </p>
              <div className="mt-2 border-t border-[#242424] pt-2 text-[11px] text-[#808080]">
                Model: <span className="text-[#D4D4D4]">{aiStatus.data?.model ?? "gpt-4.1-mini"}</span>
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
            <span>
              AI provider not configured — add <code className="font-mono text-amber-100">OPENAI_API_KEY</code>{" "}
              to <code className="font-mono text-amber-100">backend/.env</code> to enable live AskFred
              responses.
            </span>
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
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] whitespace-pre-wrap rounded-2xl bg-[#1F1A36] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#F2F2F2]">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isError = msg.status === "error";
            const tools = msg.tools ?? [];
            const proposals = msg.pending_proposals ?? [];

            return (
              <div key={msg.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#161616] text-[#A88BFF]">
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
