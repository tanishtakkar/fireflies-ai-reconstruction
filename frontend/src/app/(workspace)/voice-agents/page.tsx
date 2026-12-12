"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUp,
  Bot,
  Check,
  Loader2,
  PhoneOff,
  Play,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  useCreateVoiceAgent,
  useDeleteVoiceAgent,
  useUpdateVoiceAgent,
  useVoiceAgents,
} from "@/hooks/useDashboardApi";
import { useVoiceAgentChat, type VoiceAgentDraftOut } from "@/hooks/useCompare3Api";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Screen job candidates",
  "Handle inbound customer enquiries",
  "Qualify potential customers",
  "Schedule consultations",
  "Answer frequently asked questions",
] as const;

const INITIAL_GREETING =
  "Hello! What kind of voice agent would you like to build, and who will it be speaking with?";

export default function VoiceAgentsPage() {
  const [scope, setScope] = useState<"my" | "team">("my");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);

  // Conversational Builder state
  const [turns, setTurns] = useState<ChatTurn[]>([
    { role: "assistant", content: INITIAL_GREETING },
  ]);
  const [replyInput, setReplyInput] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);
  const [draft, setDraft] = useState<VoiceAgentDraftOut | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Local Demo Simulation state
  const [simOutput, setSimOutput] = useState<string[] | null>(null);

  // Direct quick-create fallback for existing management workflows
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickInstructions, setQuickInstructions] = useState("");

  const agentsQuery = useVoiceAgents(scope);
  const createAgent = useCreateVoiceAgent();
  const updateAgent = useUpdateVoiceAgent();
  const deleteAgent = useDeleteVoiceAgent();
  const voiceChat = useVoiceAgentChat();

  const agents = (agentsQuery.data?.items ?? []).filter((a) =>
    !search.trim() ? true : a.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const activeAgent = agents.find((a) => a.id === selectedId) ?? null;

  const startNewConversationalAgent = () => {
    setSelectedId(null);
    setShowConfigDrawer(false);
    setDraft(null);
    setChatError(null);
    setSaveNotice(null);
    setSimOutput(null);
    setTurns([{ role: "assistant", content: INITIAL_GREETING }]);
  };

  const openExistingAgent = (agentId: string) => {
    const found = (agentsQuery.data?.items ?? []).find((a) => a.id === agentId);
    setSelectedId(agentId);
    setDraft(null);
    setChatError(null);
    setSaveNotice(null);
    setSimOutput(null);
    if (found) {
      setTurns([
        {
          role: "assistant",
          content: `Loaded "${found.name}". Tell me how you'd like to revise its greeting, questions, tone, or instructions — or open Configure to edit fields directly.`,
        },
      ]);
    }
  };

  const sendConversationalTurn = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || voiceChat.isPending) return;
    setChatError(null);
    setSaveNotice(null);
    const nextTurns: ChatTurn[] = [...turns, { role: "user", content: trimmed }];
    setTurns(nextTurns);
    setReplyInput("");

    try {
      const res = await voiceChat.mutateAsync({
        messages: nextTurns,
        existing_agent_id: activeAgent?.id ?? null,
      });
      setTurns((prev) => [...prev, { role: "assistant", content: res.reply }]);
      if (res.draft_agent) {
        setDraft(res.draft_agent);
      }
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Voice Agent AI provider is currently unavailable. Check Groq API configuration or rate limits.",
      );
    }
  };

  const handleRegenerateDraft = () => {
    void sendConversationalTurn(
      "Please regenerate the structured voice agent configuration draft with clearer greeting and concise instructions.",
    );
  };

  const handleConfirmSaveDraft = async () => {
    if (!draft) return;
    setSaveNotice(null);
    if (activeAgent) {
      await updateAgent.mutateAsync({
        id: activeAgent.id,
        payload: {
          name: draft.name,
          voice_profile: draft.voice_profile,
          language: draft.language,
          greeting: draft.greeting,
          instructions: draft.instructions,
          template_type: draft.template_type,
        },
      });
      setSaveNotice(`Updated "${draft.name}" in SQLite.`);
    } else {
      const created = await createAgent.mutateAsync({
        name: draft.name,
        scope,
        template_type: draft.template_type,
        voice_profile: draft.voice_profile,
        language: draft.language,
        greeting: draft.greeting,
        instructions: draft.instructions,
        is_active: true,
      });
      setSelectedId(created.id);
      setSaveNotice(`Saved "${created.name}" to SQLite.`);
    }
    setDraft(null);
  };

  const handleQuickCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    const created = await createAgent.mutateAsync({
      name: quickName.trim(),
      scope,
      template_type: "custom",
      instructions:
        quickInstructions.trim() || "Politely gather caller context and summarize next steps.",
      greeting: `Hi! I'm your Fireflies demo voice agent for ${quickName.trim()}. How can I help?`,
      voice_profile: "Nova (Neutral)",
      language: "English (US)",
      is_active: true,
    });
    setQuickName("");
    setQuickInstructions("");
    setQuickCreateOpen(false);
    setSelectedId(created.id);
    setShowConfigDrawer(true);
  };

  const runDemoSimulation = () => {
    const target = activeAgent ?? draft;
    if (!target) return;
    if (activeAgent) {
      updateAgent.mutate({ id: activeAgent.id, payload: { increment_demo_runs: true } });
    }
    setSimOutput([
      `[Local Demo Script · ${target.voice_profile} · ${target.language}]`,
      `Agent: "${target.greeting}"`,
      `Caller (Simulated): "Hi, I'd like to share my details and confirm next steps."`,
      `Agent follows instructions: ${(target.instructions || "Standard intake").slice(0, 180)}`,
      `Notice: No live PSTN telephone call was placed. This is a local script simulation.`,
    ]);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0B0B0B] md:flex-row">
      {/* Left Pane — Reference A.png (My agents | Team agents, + New agent, search, compact list) */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[#1E1E22] bg-[#0F0F11] md:w-[248px] md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
          <div className="flex items-center gap-2">
            <h1 className="text-[14px] font-semibold text-[#F2F2F2]">Voice Agents</h1>
            <span className="text-[12px] text-[#7A7A84]">{agents.length}</span>
          </div>
          <button
            type="button"
            onClick={() => setQuickCreateOpen((v) => !v)}
            title="Quick form create"
            className="rounded-md px-1.5 py-0.5 text-[11px] text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
          >
            Quick Form
          </button>
        </div>

        {/* My agents | Team agents segmented tabs */}
        <div className="px-3">
          <div className="grid grid-cols-2 rounded-[9px] border border-[#222226] bg-[#161618] p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => {
                setScope("my");
                setSelectedId(null);
              }}
              className={`rounded-[7px] py-1.5 font-medium transition-colors ${
                scope === "my"
                  ? "bg-[#26262C] text-white"
                  : "text-[#8E8E98] hover:text-[#E5E5EC]"
              }`}
            >
              My agents
            </button>
            <button
              type="button"
              onClick={() => {
                setScope("team");
                setSelectedId(null);
              }}
              className={`rounded-[7px] py-1.5 font-medium transition-colors ${
                scope === "team"
                  ? "bg-[#26262C] text-white"
                  : "text-[#8E8E98] hover:text-[#E5E5EC]"
              }`}
            >
              Team agents
            </button>
          </div>

          {scope === "team" && (
            <div className="mt-2 rounded-[8px] border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[10.5px] text-[#9A9AA4]">
              Team Agents is a local demo workspace view (no multi-user RBAC).
            </div>
          )}

          {/* + New agent + Search row */}
          <div className="mt-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={startNewConversationalAgent}
              className="inline-flex flex-1 items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12.5px] font-medium text-[#9B7EF5] transition-colors hover:bg-[#19142B] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New agent</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search voice agents"
              className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>

          {searchOpen && (
            <div className="mt-2 flex items-center gap-1.5 rounded-[8px] border border-[#26262A] bg-[#141416] px-2.5 py-1.5">
              <Search className="h-3 w-3 text-[#70707A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search agents..."
                className="w-full bg-transparent text-[12px] text-white placeholder-[#70707A] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Agent List */}
        <div className="mt-2.5 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {agents.length === 0 ? (
            <p className="px-2 py-4 text-[12px] text-[#6E6E78]">
              No {scope === "my" ? "personal" : "team"} agents yet. Describe one to Fred to start.
            </p>
          ) : (
            agents.map((a) => {
              const isSelected = a.id === activeAgent?.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => openExistingAgent(a.id)}
                  className={`flex w-full items-center justify-between rounded-[9px] px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? "border border-[#7045EA]/50 bg-[#19142B] text-white"
                      : "border border-transparent text-[#C8C8D0] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium">{a.name}</div>
                    <div className="truncate text-[10.5px] text-[#7A7A84]">
                      {a.voice_profile} · {a.demo_runs_count} sim{a.demo_runs_count === 1 ? "" : "s"}
                    </div>
                  </div>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      a.is_active ? "bg-emerald-400" : "bg-[#55555E]"
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Conversational Workspace — Reference A.png */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Centered Pill + Configure/Simulate Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1D20] px-5 py-3">
          <div className="hidden w-28 sm:block" />
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2C2446] bg-[#161322] px-3.5 py-1 text-[12.5px] font-medium text-[#E5E5EC]">
            <Bot className="h-3.5 w-3.5 text-[#9B7EF5]" />
            <span>{activeAgent ? activeAgent.name : "Custom Agent"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {activeAgent && (
              <>
                <button
                  type="button"
                  onClick={() => setShowConfigDrawer((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    showConfigDrawer
                      ? "border-[#7045EA]/60 bg-[#19142B] text-white"
                      : "border-[#26262A] bg-[#141416] text-[#C8C8D0] hover:text-white"
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Configure</span>
                </button>
                <button
                  type="button"
                  onClick={runDemoSimulation}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#7045EA] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[#5F35D8]"
                >
                  <Play className="h-3 w-3" />
                  <span>Try Demo Script</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Honest Telephony Limitation Notice */}
        <div className="flex items-center gap-2 border-b border-[#1A1A1D] bg-[#111113] px-5 py-2 text-[11px] text-[#8E8E98]">
          <PhoneOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>
            Local AI builder &amp; script simulator only — live PSTN phone dialing and external telephony calls are not enabled.
          </span>
        </div>

        {/* Optional Quick-Create Form (preserves fast direct creation) */}
        {quickCreateOpen && (
          <form
            onSubmit={(e) => void handleQuickCreateSubmit(e)}
            className="border-b border-[#222226] bg-[#141416] px-6 py-4"
          >
            <div className="mx-auto flex max-w-2xl flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[180px]">
                <label className="block text-[11px] text-[#9A9AA4]">Agent Name</label>
                <input
                  type="text"
                  required
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="e.g. Candidate Screening Agent"
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A2E] bg-[#0D0D0F] px-3 py-1.5 text-[12.5px] text-white focus:border-[#7045EA] focus:outline-none"
                />
              </div>
              <div className="flex-[1.5] min-w-[200px]">
                <label className="block text-[11px] text-[#9A9AA4]">Instructions</label>
                <input
                  type="text"
                  value={quickInstructions}
                  onChange={(e) => setQuickInstructions(e.target.value)}
                  placeholder="Ask 3 screening questions and summarize fit"
                  className="mt-1 w-full rounded-[9px] border border-[#2A2A2E] bg-[#0D0D0F] px-3 py-1.5 text-[12.5px] text-white focus:border-[#7045EA] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={createAgent.isPending}
                className="rounded-[9px] bg-[#7045EA] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
              >
                Create Agent
              </button>
              <button
                type="button"
                onClick={() => setQuickCreateOpen(false)}
                className="rounded-[9px] border border-[#2A2A2E] px-2.5 py-1.5 text-[12px] text-[#A0A0A8]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Scrollable Conversation + Structured Draft Preview + Existing Config Editor */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="mx-auto flex max-w-[680px] flex-col gap-4">
            {/* Existing Agent Direct Config Panel when toggled */}
            {activeAgent && showConfigDrawer && (
              <div className="rounded-[14px] border border-[#242428] bg-[#141416] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] font-semibold text-[#F2F2F2]">
                    Agent Configuration · {activeAgent.name}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateAgent.mutate({
                          id: activeAgent.id,
                          payload: { is_active: !activeAgent.is_active },
                        })
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                        activeAgent.is_active
                          ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                          : "border-[#2E2E34] bg-[#1C1C20] text-[#9A9AA4]"
                      }`}
                    >
                      {activeAgent.is_active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete voice agent"
                      onClick={() => {
                        deleteAgent.mutate(activeAgent.id);
                        setSelectedId(null);
                        setShowConfigDrawer(false);
                      }}
                      className="rounded-md border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] text-[#8E8E98]">Voice Profile</label>
                    <select
                      aria-label="Voice Profile"
                      value={activeAgent.voice_profile}
                      onChange={(e) =>
                        updateAgent.mutate({
                          id: activeAgent.id,
                          payload: { voice_profile: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-[9px] border border-[#26262A] bg-[#0D0D0F] px-3 py-1.5 text-[12.5px] text-white"
                    >
                      <option value="Nova (Neutral)">Nova (Neutral)</option>
                      <option value="Atlas (Executive)">Atlas (Executive)</option>
                      <option value="Sage (Warm)">Sage (Warm)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#8E8E98]">Language</label>
                    <select
                      aria-label="Language"
                      value={activeAgent.language}
                      onChange={(e) =>
                        updateAgent.mutate({
                          id: activeAgent.id,
                          payload: { language: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-[9px] border border-[#26262A] bg-[#0D0D0F] px-3 py-1.5 text-[12.5px] text-white"
                    >
                      <option value="English (US)">English (US)</option>
                      <option value="English (UK)">English (UK)</option>
                      <option value="Spanish">Spanish</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-[#8E8E98]">Opening Greeting</label>
                  <textarea
                    rows={2}
                    defaultValue={activeAgent.greeting}
                    key={`g-${activeAgent.id}-${activeAgent.updated_at}`}
                    onBlur={(e) =>
                      updateAgent.mutate({
                        id: activeAgent.id,
                        payload: { greeting: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-[9px] border border-[#26262A] bg-[#0D0D0F] px-3 py-2 text-[12.5px] text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#8E8E98]">Agent Instructions</label>
                  <textarea
                    rows={3}
                    defaultValue={activeAgent.instructions}
                    key={`i-${activeAgent.id}-${activeAgent.updated_at}`}
                    onBlur={(e) =>
                      updateAgent.mutate({
                        id: activeAgent.id,
                        payload: { instructions: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-[9px] border border-[#26262A] bg-[#0D0D0F] px-3 py-2 text-[12.5px] text-white"
                  />
                </div>
              </div>
            )}

            {/* Local Simulation Output */}
            {simOutput && (
              <div className="rounded-[12px] border border-[#7045EA]/35 bg-[#171226] p-4">
                <div className="flex items-center justify-between text-[11.5px] font-medium text-violet-300">
                  <span>Local Script Simulation (Demo)</span>
                  <button
                    type="button"
                    onClick={() => setSimOutput(null)}
                    className="text-violet-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 space-y-1.5 text-[12.5px] text-[#E5E5EC]">
                  {simOutput.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {turns.map((t, idx) => (
              <div
                key={idx}
                className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[12px] px-4 py-2.5 text-[13.5px] leading-relaxed ${
                    t.role === "user"
                      ? "bg-[#232328] text-[#F2F2F2]"
                      : "text-[#E5E5EC]"
                  }`}
                >
                  {t.content}
                </div>
              </div>
            ))}

            {/* Suggested Prompts on initial empty turn */}
            {turns.length === 1 && !activeAgent && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTED_PROMPTS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendConversationalTurn(suggestion)}
                    className="rounded-full border border-[#26262A] bg-[#141416] px-3 py-1.5 text-[12px] text-[#C8C8D0] transition-colors hover:border-[#7045EA]/60 hover:bg-[#19142B] hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {voiceChat.isPending && (
              <div className="flex items-center gap-2 px-2 text-[12.5px] text-[#8E8E98]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9B7EF5]" />
                <span>Fred is thinking...</span>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[10px] border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{chatError}</span>
              </div>
            )}

            {saveNotice && (
              <div className="flex items-center gap-2 rounded-[10px] border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-[12.5px] text-emerald-200">
                <Check className="h-4 w-4 shrink-0" />
                <span>{saveNotice}</span>
              </div>
            )}

            {/* Structured Draft Agent Preview Card (Editable + Explicit Save Confirmation) */}
            {draft && (
              <div className="rounded-[14px] border border-[#7045EA]/45 bg-[#141418] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#F2F2F2]">
                      Proposed Voice Agent Draft
                    </div>
                    <div className="text-[11px] text-[#8E8E98]">
                      Review and edit before saving to SQLite.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerateDraft}
                    disabled={voiceChat.isPending}
                    className="inline-flex items-center gap-1 rounded-[8px] border border-[#2A2A30] px-2.5 py-1 text-[11.5px] text-[#C8C8D0] hover:bg-white/[0.05]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Regenerate</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] text-[#8E8E98]">Name</label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="mt-1 w-full rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#8E8E98]">Voice Profile</label>
                    <select
                      value={draft.voice_profile}
                      onChange={(e) => setDraft({ ...draft, voice_profile: e.target.value })}
                      className="mt-1 w-full rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                    >
                      <option value="Nova (Neutral)">Nova (Neutral)</option>
                      <option value="Atlas (Executive)">Atlas (Executive)</option>
                      <option value="Sage (Warm)">Sage (Warm)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#8E8E98]">Language</label>
                    <input
                      type="text"
                      value={draft.language}
                      onChange={(e) => setDraft({ ...draft, language: e.target.value })}
                      className="mt-1 w-full rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-[#8E8E98]">Opening Greeting</label>
                  <textarea
                    rows={2}
                    value={draft.greeting}
                    onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
                    className="mt-1 w-full rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#8E8E98]">Instructions</label>
                  <textarea
                    rows={3}
                    value={draft.instructions}
                    onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
                    className="mt-1 w-full rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={runDemoSimulation}
                    className="rounded-[8px] border border-[#2A2A30] px-3 py-1.5 text-[12px] text-[#D4D4DC] hover:bg-white/[0.05]"
                  >
                    Simulate Script
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmSaveDraft()}
                    disabled={createAgent.isPending || updateAgent.isPending}
                    className="rounded-[8px] bg-[#7045EA] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#5F35D8] disabled:opacity-50"
                  >
                    {activeAgent ? "Save Changes" : "Save Agent"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Composer: Reply to Fred... (Reference A.png) */}
        <div className="border-t border-[#1D1D20] bg-[#0B0B0B] px-5 py-3.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendConversationalTurn(replyInput);
            }}
            className="mx-auto flex max-w-[680px] items-center gap-2 rounded-[13px] border border-[#26262A] bg-[#141416] px-3.5 py-2.5 focus-within:border-[#7045EA]/60"
          >
            <input
              type="text"
              value={replyInput}
              onChange={(e) => setReplyInput(e.target.value)}
              placeholder="Reply to Fred..."
              aria-label="Reply to Fred"
              className="flex-1 bg-transparent text-[13.5px] text-[#F2F2F2] placeholder-[#70707A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!replyInput.trim() || voiceChat.isPending}
              aria-label="Send message to Fred"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white transition-colors hover:bg-[#5F35D8] disabled:bg-[#2B2446] disabled:text-[#8E82B8]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
