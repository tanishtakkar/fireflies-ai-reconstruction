"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUp, Layers, Mic, Plus, Sparkles } from "lucide-react";
import { searchApi } from "@/lib/api-client";
import { formatMs } from "@/lib/formatters";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Central AskFred Composer matching download (8).png.
 * Connected to live FastAPI GET /api/v1/search?q= to return grounded excerpts
 * from persisted SQLite meetings (explicitly labeled as local deterministic search).
 */
export function AskFredComposer() {
  const { state, updateState, activeChatId, setActiveChatId } = useWorkspace();
  const [prompt, setPrompt] = useState("");
  const [searching, setSearching] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [micNotice, setMicNotice] = useState(false);

  const activeThread = state.demoChats.find((c) => c.id === activeChatId) ?? null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || searching) return;

    setSearching(true);
    setPrompt("");
    setMicNotice(false);

    const now = new Date().toISOString();
    const userMsg = {
      id: `msg_u_${Date.now()}`,
      role: "user" as const,
      content: trimmed,
      createdAt: now,
    };

    let assistantReply = "";
    try {
      const res = await searchApi.search(trimmed, "all", 4);
      if (res.hits && res.hits.length > 0) {
        const lines = res.hits.map((h) => {
          const ts =
            h.timestamp_ms !== null && h.timestamp_ms !== undefined
              ? ` @${formatMs(h.timestamp_ms)}`
              : "";
          const spk = h.speaker_label ? ` (${h.speaker_label})` : "";
          return `• [${h.meeting_title}${ts}]${spk}: ${h.snippet}`;
        });
        assistantReply =
          `Grounded Local Search (${res.engine.toUpperCase()} — ${res.total} match${res.total === 1 ? "" : "es"}):\n` +
          lines.join("\n");
      } else {
        assistantReply = `Grounded Local Search: No stored meetings or transcripts matched "${trimmed}". Try searching terms like "Northstar", "FTS5", "roadmap", or "webhook".`;
      }
    } catch {
      assistantReply =
        "Unable to reach FastAPI search endpoint. Ensure the backend is running on port 8000.";
    } finally {
      setSearching(false);
    }

    const assistantMsg = {
      id: `msg_a_${Date.now() + 1}`,
      role: "assistant" as const,
      content: assistantReply,
      createdAt: new Date().toISOString(),
    };

    updateState((prev) => {
      const checklistWithAskFred = prev.checklistCompletedIds.includes("try_askfred")
        ? prev.checklistCompletedIds
        : [...prev.checklistCompletedIds, "try_askfred"];

      if (activeThread) {
        return {
          ...prev,
          checklistCompletedIds: checklistWithAskFred,
          demoChats: prev.demoChats.map((c) =>
            c.id === activeThread.id
              ? {
                  ...c,
                  messages: [...c.messages, userMsg, assistantMsg],
                  updatedAt: now,
                }
              : c,
          ),
        };
      }

      const newId = `chat_${Date.now()}`;
      setActiveChatId(newId);
      return {
        ...prev,
        checklistCompletedIds: checklistWithAskFred,
        demoChats: [
          {
            id: newId,
            title: trimmed.slice(0, 36),
            messages: [userMsg, assistantMsg],
            updatedAt: now,
          },
          ...prev.demoChats,
        ],
      };
    });
  };

  return (
    <div id="askfred" className="w-full max-w-[600px]">
      <h1 className="text-center text-[22px] font-medium tracking-[-0.02em] text-[#F2F2F2] sm:text-[24px]">
        How can I help you today?
      </h1>

      {activeThread && (
        <div className="mt-5 max-h-60 space-y-2.5 overflow-y-auto rounded-xl border border-[#252525] bg-[#151515] p-4 text-xs">
          <div className="flex items-center justify-between border-b border-[#222222] pb-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#A88BFF]">
              <Sparkles className="h-3.5 w-3.5" />
              AskFred · Grounded Local Search (Deterministic)
            </span>
            <button
              type="button"
              onClick={() => setActiveChatId(null)}
              className="text-[11px] text-[#A0A0A0] hover:text-[#F2F2F2]"
            >
              Clear view
            </button>
          </div>
          {activeThread.messages.map((msg) => (
            <div
              key={msg.id}
              className={`whitespace-pre-line rounded-xl px-3 py-2 leading-relaxed ${
                msg.role === "user"
                  ? "ml-8 bg-[#1F1A36] text-[#F2F2F2]"
                  : "mr-4 border border-[#242424] bg-[#111111] text-[#D4D4D4]"
              }`}
            >
              {msg.content}
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="mt-5 rounded-[13px] border border-[#262626] bg-[#161616] px-3.5 pb-3 pt-3.5 transition-colors focus-within:border-[#7045EA]/55"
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
              void handleSubmit(e);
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
              title="Connected demo tools"
              aria-label="Connected demo tools"
              aria-expanded={toolsOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8A8A] transition-colors hover:bg-white/5 hover:text-[#F2F2F2]"
            >
              <Layers className="h-4 w-4" />
            </button>

            {toolsOpen && (
              <div className="absolute bottom-10 left-0 z-40 w-60 rounded-xl border border-[#262626] bg-[#161616] p-3 text-xs shadow-2xl">
                <div className="font-medium text-[#F2F2F2]">Workspace Context (Demo)</div>
                <p className="mt-1 text-[11px] text-[#A0A0A0]">
                  {state.connectedIntegrations.length > 0
                    ? `Active: ${state.connectedIntegrations.join(", ")}`
                    : "No demo connectors active yet."}
                </p>
                <Link
                  href="/integrations"
                  onClick={() => setToolsOpen(false)}
                  className="mt-2 inline-block text-[11px] font-medium text-[#A88BFF] hover:text-white"
                >
                  Manage Connectors →
                </Link>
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

            <button
              type="submit"
              disabled={!prompt.trim() || searching}
              aria-label="Send prompt to AskFred"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white transition-colors hover:bg-[#6237DC] disabled:bg-[#2B2446] disabled:text-[#8E82B8]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {micNotice && (
          <p className="mt-2 border-t border-[#242424] pt-2 text-[11px] text-amber-300">
            Voice input is a demonstration placeholder—type a keyword above to search SQLite meetings.
          </p>
        )}
      </form>
    </div>
  );
}
