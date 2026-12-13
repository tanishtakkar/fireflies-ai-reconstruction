"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Image as ImageIcon,
  Lightbulb,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import { useAppLocale } from "@/i18n/LocaleContext";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { FredMascot } from "./FredMascot";

interface SupportMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  isWelcome?: boolean;
  isError?: boolean;
  retryPrompt?: string;
}

const SESSION_STORAGE_KEY = "ff_public_support_session_v1";
const NOTICE_DISMISSED_KEY = "ff_public_support_notice_dismissed_v1";

function createWelcomeMessages(): SupportMessage[] {
  return [
    {
      id: "welcome-1",
      role: "assistant",
      isWelcome: true,
      content:
        "Hello, I'm Fred, an AI assistant designed to help you with your questions. To reach out to a human, please use the widget on app.fireflies.ai.",
    },
    {
      id: "welcome-2",
      role: "assistant",
      isWelcome: true,
      content: "How can I help you today? 👋",
    },
  ];
}

const SUGGESTED_QUESTIONS = [
  {
    id: "meeting-summary",
    label: "Meeting summary",
    prompt: "How does Fireflies generate a meeting summary?",
  },
  {
    id: "action-items",
    label: "Action items",
    prompt: "How does Fireflies capture and track action items?",
  },
] as const;

function FredAvatar({ size = "sm" }: { size?: "sm" | "md" }) {
  const dim = size === "md" ? "!h-10 !w-10" : "!h-7 !w-7";
  return (
    <FredMascot
      variant="badge"
      className={`${dim} !border-[#E5DCFF] !bg-gradient-to-b !from-[#F5F0FF] !via-[#EDE6FF] !to-[#E3D8FF] !shadow-none`}
    />
  );
}

export function PublicSupportWidget() {
  const t = useTranslations("supportWidget");
  const tCommon = useTranslations("common");
  const { locale } = useAppLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"chat" | "overview">("chat");
  const [messages, setMessages] = useState<SupportMessage[]>(createWelcomeMessages);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<"checking" | "online" | "offline">("checking");
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);

  // Restore session-only conversation & notice dismissal on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SupportMessage[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          setMessages(parsed);
        }
      }
      if (sessionStorage.getItem(NOTICE_DISMISSED_KEY) === "1") {
        setNoticeDismissed(true);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  // Persist non-streaming messages to sessionStorage
  useEffect(() => {
    if (isStreaming) return;
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore quota errors
    }
  }, [messages, isStreaming]);

  // Check real backend operational status when widget opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch("/api/v1/public/support/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { operational?: boolean } | null) => {
        if (!active) return;
        setServiceStatus(data?.operational ? "online" : "offline");
      })
      .catch(() => {
        if (active) setServiceStatus("offline");
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Auto-scroll conversation to latest message
  useEffect(() => {
    if (isOpen && viewMode === "chat") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isOpen, viewMode, isStreaming]);

  // Cleanup any in-flight stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const submitMessage = useCallback(
    async (rawText: string, { isRetry = false, retryErrorId }: { isRetry?: boolean; retryErrorId?: string } = {}) => {
      const text = rawText.trim();
      if (!text || sendingRef.current) return;

      sendingRef.current = true;
      setIsStreaming(true);
      setViewMode("chat");
      setAttachmentNotice(null);
      setConfirmResetOpen(false);
      if (!isRetry) {
        setInputValue("");
      }

      const historyPayload = messages
        .filter((m) => !m.isWelcome && !m.isError && m.content.trim().length > 0)
        .slice(-16)
        .map((m) => ({ role: m.role, content: m.content }));

      const assistantId = `asst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      setMessages((prev) => {
        const cleaned = retryErrorId ? prev.filter((m) => m.id !== retryErrorId) : prev;
        if (isRetry) {
          return [...cleaned, { id: assistantId, role: "assistant", content: "" }];
        }
        const userMsg: SupportMessage = {
          id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "user",
          content: text,
        };
        return [...cleaned, userMsg, { id: assistantId, role: "assistant", content: "" }];
      });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/v1/public/support/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
          },
          body: JSON.stringify({
            message: text,
            history: historyPayload,
            locale,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const errMessage =
            res.status === 429
              ? "Too many messages right now. Please wait a few seconds and try again."
              : "Unable to reach the support assistant right now. Please try again.";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: errMessage, isError: true, retryPrompt: text }
                : m,
            ),
          );
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let receivedAnyText = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";

          for (const block of blocks) {
            if (!block.trim()) continue;
            let eventType = "message";
            let dataRaw = "";
            for (const line of block.split("\n")) {
              if (line.startsWith("event:")) {
                eventType = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataRaw += line.slice(5).trim();
              }
            }
            if (!dataRaw) continue;
            try {
              const parsed = JSON.parse(dataRaw) as {
                delta?: string;
                content?: string;
                message?: string;
              };
              if (eventType === "delta" && parsed.delta) {
                receivedAnyText = true;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: m.content + parsed.delta } : m,
                  ),
                );
              } else if (eventType === "done" && parsed.content) {
                receivedAnyText = true;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: parsed.content ?? m.content } : m,
                  ),
                );
              } else if (eventType === "error") {
                receivedAnyText = true;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          content:
                            parsed.message ||
                            "Support assistant is temporarily unavailable. Please try again.",
                          isError: true,
                          retryPrompt: text,
                        }
                      : m,
                  ),
                );
              }
            } catch {
              // Ignore malformed SSE chunk
            }
          }
        }

        if (!receivedAnyText) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: "No response received from the support service. Please retry.",
                    isError: true,
                    retryPrompt: text,
                  }
                : m,
            ),
          );
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: "Connection interrupted. Please check your network and retry.",
                    isError: true,
                    retryPrompt: text,
                  }
                : m,
            ),
          );
        }
      } finally {
        sendingRef.current = false;
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [messages, locale],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submitMessage(inputValue);
    }
  };

  const handleResetConversation = () => {
    abortRef.current?.abort();
    sendingRef.current = false;
    setIsStreaming(false);
    const fresh = createWelcomeMessages();
    setMessages(fresh);
    setConfirmResetOpen(false);
    setAttachmentNotice(null);
    setViewMode("chat");
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  };

  const handleDismissNotice = () => {
    setNoticeDismissed(true);
    try {
      sessionStorage.setItem(NOTICE_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage error
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAttachmentNotice(
      `"${file.name}" cannot be uploaded here — file and image attachments are not supported in the public support chat. Paste your question as text or sign in to import transcripts.`,
    );
  };

  const hasUserMessages = messages.some((m) => m.role === "user");

  return (
    <>
      {/* Full Fireflies-Style Light Support Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="Fireflies AI support chat"
          data-testid="public-support-panel"
          className="fixed inset-x-2.5 bottom-[78px] top-3 z-[60] flex flex-col overflow-hidden rounded-[20px] border border-black/[0.08] bg-white text-[#111827] shadow-[0_24px_80px_rgba(0,0,0,0.42)] transition-all duration-200 sm:inset-auto sm:bottom-[82px] sm:right-5 sm:h-[min(720px,calc(100vh-108px))] sm:w-[480px] lg:w-[510px]"
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === "chat" ? "overview" : "chat"))}
                aria-label={viewMode === "chat" ? "Show support topics overview" : "Return to chat"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <FredAvatar size="md" />
              <div>
                <div className="text-[15px] font-semibold leading-tight text-[#111827]">
                  {t("title")}
                </div>
                <div
                  data-testid="support-status-label"
                  className="mt-0.5 flex items-center gap-1.5 text-[12px] text-gray-500"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      serviceStatus === "online"
                        ? "bg-emerald-500"
                        : serviceStatus === "offline"
                          ? "bg-amber-500"
                          : "bg-gray-300"
                    }`}
                  />
                  <span>
                    {serviceStatus === "online"
                      ? t("statusActive")
                      : serviceStatus === "offline"
                        ? t("statusOffline")
                        : tCommon("loading")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <LanguageSelector variant="compact" theme="light" />
              <button
                type="button"
                onClick={() => setConfirmResetOpen((v) => !v)}
                aria-label={t("refreshLabel")}
                title={t("refreshLabel")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Deliberate New-Conversation Confirmation Bar */}
          {confirmResetOpen && (
            <div
              data-testid="support-reset-confirm"
              className="flex shrink-0 items-center justify-between border-b border-violet-100 bg-violet-50/70 px-5 py-2.5 text-[12.5px] text-gray-700"
            >
              <span>Start a fresh support conversation?</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="rounded-md px-2.5 py-1 text-gray-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetConversation}
                  className="rounded-md bg-[#7045EA] px-2.5 py-1 font-medium text-white hover:bg-[#5E35D4]"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Body: Overview or Scrollable Chat Messages */}
          {viewMode === "overview" ? (
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <h3 className="text-[15px] font-semibold text-gray-900">
                Public Support Assistant
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-gray-600">
                Ask Fred about Fireflies features, meeting summaries, action items, integrations,
                or getting started on the Free Plan.
              </p>
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setViewMode("chat")}
                  className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-[13.5px] font-medium text-gray-800 hover:bg-gray-100"
                >
                  <span>Continue current conversation</span>
                  <span className="text-xs text-[#7045EA]">Open →</span>
                </button>
                <Link
                  href="/auth/signup"
                  onClick={() => setIsOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-[13.5px] font-medium text-gray-800 hover:bg-gray-50"
                >
                  <span>Sign in to local demo workspace</span>
                  <span className="text-xs text-gray-400">/auth/signup</span>
                </Link>
              </div>
              <p className="mt-5 rounded-xl bg-gray-50 p-3.5 text-[12px] leading-relaxed text-gray-500">
                Need human support? Reach a human agent through the support widget on{" "}
                <span className="font-medium text-[#7045EA]">app.fireflies.ai</span>. This public
                chat does not access private meetings or workspace data.
              </p>
            </div>
          ) : (
            <div
              data-testid="public-support-messages"
              className="flex-1 space-y-3.5 overflow-y-auto px-4 py-5 sm:px-5"
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    data-testid={isUser ? "support-msg-user" : "support-msg-assistant"}
                    className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && <FredAvatar size="sm" />}
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-[13.5px] leading-[1.55] ${
                        isUser
                          ? "rounded-br-md bg-[#7045EA] text-white"
                          : msg.isError
                            ? "rounded-bl-md border border-red-200 bg-red-50 text-red-800"
                            : "rounded-bl-md bg-[#F3F4F6] text-[#1F2937]"
                      }`}
                    >
                      {msg.id === "welcome-1" ? (
                        <span>
                          {t("welcome1")}{" "}
                          <Link
                            href="/auth/signup"
                            onClick={() => setIsOpen(false)}
                            className="font-medium text-[#7045EA] hover:underline"
                          >
                            app.fireflies.ai
                          </Link>
                          .
                        </span>
                      ) : msg.id === "welcome-2" ? (
                        <span>{t("welcome2")}</span>
                      ) : msg.content ? (
                        <span className="whitespace-pre-wrap break-words">{msg.content}</span>
                      ) : (
                        <span
                          data-testid="support-typing-indicator"
                          className="inline-flex items-center gap-1 py-1 text-gray-500"
                          aria-label="Fred is typing"
                        >
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />
                        </span>
                      )}

                      {msg.isError && msg.retryPrompt && (
                        <div className="mt-2">
                          <button
                            type="button"
                            onClick={() =>
                              void submitMessage(msg.retryPrompt!, {
                                isRetry: true,
                                retryErrorId: msg.id,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[12px] font-medium text-red-700 hover:bg-red-50"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Retry
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={scrollEndRef} />
            </div>
          )}

          {/* Suggested Question Chips + Composer + Footer */}
          <div className="shrink-0 bg-white">
            {/* Suggested Questions */}
            {viewMode === "chat" && !hasUserMessages && (
              <div
                data-testid="support-suggested-chips"
                className="flex flex-wrap items-center gap-2 px-4 pb-3 sm:px-5"
              >
                {SUGGESTED_QUESTIONS.map((chip) => {
                  const chipLabel =
                    chip.id === "meeting-summary"
                      ? t("chipMeetingSummary")
                      : t("chipActionItems");
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void submitMessage(chipLabel)}
                      className="rounded-xl border border-gray-200/80 bg-[#F4F5F7] px-4 py-2 text-[13.5px] font-medium text-[#4B5563] transition-colors hover:border-gray-300 hover:bg-[#EAECEF] disabled:opacity-50"
                    >
                      {chipLabel}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Attachment Truthful Validation Notice */}
            {attachmentNotice && (
              <div
                data-testid="support-attachment-notice"
                className="mx-4 mb-2 flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900 sm:mx-5"
              >
                <span>{attachmentNotice}</span>
                <button
                  type="button"
                  onClick={() => setAttachmentNotice(null)}
                  aria-label="Dismiss attachment notice"
                  className="shrink-0 rounded p-0.5 text-amber-700 hover:bg-amber-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Composer */}
            <div className="px-4 pb-3 sm:px-5">
              <div className="flex items-end gap-2 rounded-2xl border border-gray-200/90 bg-[#F7F8FA] px-3.5 py-2 focus-within:border-[#7045EA]/50 focus-within:bg-white">
                <textarea
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t("placeholder")}
                  aria-label={t("placeholder")}
                  maxLength={2000}
                  disabled={isStreaming}
                  className="max-h-24 min-h-[28px] flex-1 resize-none bg-transparent py-1 text-[13.5px] text-gray-900 placeholder:text-gray-400 focus:outline-none disabled:opacity-60"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  aria-label="Upload attachment"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach image or file"
                  className="mb-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7045EA] transition-colors hover:bg-violet-50"
                >
                  <ImageIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={isStreaming || inputValue.trim().length === 0}
                  onClick={() => void submitMessage(inputValue)}
                  aria-label="Send message"
                  className="mb-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7045EA] text-white transition-all hover:bg-[#5E35D4] disabled:bg-[#C7B6F8] disabled:cursor-not-allowed"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Footer: Powered by Fireflies.ai + Dismissible Privacy Notice */}
            <footer className="border-t border-gray-100 px-4 pb-3.5 pt-2.5 sm:px-5">
              <div className="flex items-center justify-center gap-1.5 text-[12px] text-gray-500">
                <span>{t("poweredBy")}</span>
                <span className="font-semibold text-gray-900">Fireflies.ai</span>
                <FirefliesLogo size={16} showWordmark={false} />
              </div>

              {!noticeDismissed && (
                <div
                  data-testid="support-privacy-notice"
                  className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-gray-600"
                >
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <p className="flex-1">
                    {t("termsPrefix")}{" "}
                    <Link
                      href="/#security"
                      onClick={() => setIsOpen(false)}
                      className="text-[#7045EA] hover:underline"
                    >
                      {t("termsOfService")}
                    </Link>
                    ,{" "}
                    <Link
                      href="/#security"
                      onClick={() => setIsOpen(false)}
                      className="text-[#7045EA] hover:underline"
                    >
                      {t("privacyPolicy")}
                    </Link>{" "}
                    {t("and")}{" "}
                    <Link
                      href="/#security"
                      onClick={() => setIsOpen(false)}
                      className="text-[#7045EA] hover:underline"
                    >
                      {t("dataProcessing")}
                    </Link>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={handleDismissNotice}
                    aria-label="Dismiss privacy notice"
                    className="shrink-0 rounded p-0.5 text-gray-400 hover:bg-gray-200/70 hover:text-gray-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </footer>
          </div>
        </section>
      )}

      {/* Floating Circular Purple Launcher / Close Toggle */}
      <div className="fixed bottom-5 right-5 z-[60]">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          data-testid="public-support-launcher"
          aria-label={isOpen ? "Close support chat" : "Open Fireflies AI support chat"}
          aria-expanded={isOpen}
          className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#7045EA] text-white shadow-[0_10px_30px_rgba(112,69,234,0.45)] transition-transform duration-150 hover:scale-105 hover:bg-[#5E35D4] active:scale-95"
        >
          {isOpen ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
        </button>
      </div>
    </>
  );
}
