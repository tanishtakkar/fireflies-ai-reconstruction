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
    <div id="askfred" className="w-full max-w-[660px]">
      <h1 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
        How can I help you today?
      </h1>

      {activeThread && (
        <div className="mt-5 max-h-60 space-y-2.5 overflow-y-auto rounded-2xl border border-[#232530] bg-[#14151B] p-4 text-xs">
          <div className="flex items-center justify-between border-b border-[#20222C] pb-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              AskFred · Grounded Local Search (Deterministic)
            </span>
            <button
              type="button"
              onClick={() => setActiveChatId(null)}
              className="text-[11px] text-[#9CA3AF] hover:text-white"
            >
              Clear view
            </button>
          </div>
          {activeThread.messages.map((msg) => (
            <div
              key={msg.id}
              className={`whitespace-pre-line rounded-xl px-3 py-2 leading-relaxed ${
                msg.role === "user"
                  ? "ml-8 bg-[#23203A] text-white"
                  : "mr-4 border border-[#22242E] bg-[#101116] text-[#D1D5DB]"
              }`}
            >
              {msg.content}
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="mt-6 rounded-2xl border border-[#262833] bg-[#16171C] p-3.5 shadow-lg transition-colors focus-within:border-violet-500/60"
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
          placeholder="Ask, find, or tell me what to do next (e.g. Northstar, FTS5, webhook)"
          className="w-full resize-none bg-transparent px-1 text-sm text-white placeholder-[#7F8496] focus:outline-none"
        />

        <div className="mt-2 flex items-center justify-between">
          <div className="relative flex items-center gap-1">
            <Link
              href="/meetings/import"
              title="Import transcript"
              aria-label="Import transcript"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              title="Connected demo tools"
              aria-label="Connected demo tools"
              aria-expanded={toolsOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-white"
            >
              <Layers className="h-4 w-4" />
            </button>

            {toolsOpen && (
              <div className="absolute bottom-10 left-0 z-40 w-60 rounded-xl border border-[#262834] bg-[#15161E] p-3 text-xs shadow-2xl">
                <div className="font-semibold text-white">Workspace Context (Demo)</div>
                <p className="mt-1 text-[11px] text-[#9CA3AF]">
                  {state.connectedIntegrations.length > 0
                    ? `Active: ${state.connectedIntegrations.join(", ")}`
                    : "No demo connectors active yet."}
                </p>
                <Link
                  href="/integrations"
                  onClick={() => setToolsOpen(false)}
                  className="mt-2 inline-block text-[11px] font-semibold text-violet-400 hover:text-violet-300"
                >
                  Manage Connectors →
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMicNotice((v) => !v)}
              title="Voice dictation (Demo placeholder)"
              aria-label="Voice input placeholder"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-white"
            >
              <Mic className="h-4 w-4" />
            </button>

            <button
              type="submit"
              disabled={!prompt.trim() || searching}
              aria-label="Send prompt to AskFred"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4A3B8C] text-white transition-colors hover:bg-[#7C4DFF] disabled:opacity-45"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {micNotice && (
          <p className="mt-2 border-t border-[#22242E] pt-2 text-[11px] text-amber-300">
            Voice input is a demonstration placeholder—type a keyword above to search SQLite meetings.
          </p>
        )}
      </form>
    </div>
  );
}
