"use client";

import { useState } from "react";
import {
  ArrowUp,
  Bot,
  Clock,
  MessageSquare,
  Mic,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  type VoiceAgentOut,
  useCreateVoiceAgent,
  useDeleteVoiceAgent,
  useUpdateVoiceAgent,
  useVoiceAgents,
} from "@/hooks/useDashboardApi";

const TEMPLATES = [
  {
    type: "screening_interview",
    title: "Screening interview",
    subtitle: "Assess candidate skills",
    color: "bg-pink-500/20 text-pink-300",
    icon: UserCheck,
    prompt: "Screen candidates for a remote engineering role and score technical clarity, architecture, and communication.",
  },
  {
    type: "discovery_call",
    title: "Discovery call",
    subtitle: "Qualify prospects",
    color: "bg-emerald-500/20 text-emerald-300",
    icon: Search,
    prompt: "Run a structured 10-minute discovery call to understand team size, meeting volume, and pain points.",
  },
  {
    type: "progress_check_in",
    title: "Progress check-in",
    subtitle: "Surface blockers",
    color: "bg-violet-500/20 text-violet-300",
    icon: Clock,
    prompt: "Collect weekly sprint updates, surface blockers, and confirm next-day priorities.",
  },
  {
    type: "user_testimonial",
    title: "User testimonial",
    subtitle: "Capture customer stories",
    color: "bg-blue-500/20 text-blue-300",
    icon: MessageSquare,
    prompt: "Interview happy customers about measurable time saved and favorite workflow features.",
  },
  {
    type: "performance_review",
    title: "Performance review",
    subtitle: "Goals and feedback",
    color: "bg-sky-500/20 text-sky-300",
    icon: TrendingUp,
    prompt: "Guide a structured self-reflection covering quarterly achievements, growth goals, and support needed.",
  },
  {
    type: "user_research",
    title: "User research",
    subtitle: "Uncover product insights",
    color: "bg-amber-500/20 text-amber-300",
    icon: Users,
    prompt: "Conduct a usability interview asking about onboarding friction and missing integrations.",
  },
];

export default function VoiceAgentsPage() {
  const [scope, setScope] = useState<"my" | "team">("my");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [promptInput, setPromptInput] = useState("");
  const [simOutput, setSimOutput] = useState<string | null>(null);

  const agentsQuery = useVoiceAgents(scope);
  const createAgent = useCreateVoiceAgent();
  const updateAgent = useUpdateVoiceAgent();
  const deleteAgent = useDeleteVoiceAgent();

  const agents = (agentsQuery.data?.items ?? []).filter((a) =>
    search.trim()
      ? a.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        a.instructions.toLowerCase().includes(search.trim().toLowerCase())
      : true,
  );
  const selectedAgent: VoiceAgentOut | null =
    agents.find((a) => a.id === selectedId) ?? null;

  const handleQuickCreate = async (customPrompt?: string, templateType = "custom", templateTitle?: string) => {
    const instr = (customPrompt ?? promptInput).trim();
    if (!instr) return;
    const derivedName = templateTitle
      ? `${templateTitle} Agent`
      : instr.split(" ").slice(0, 4).join(" ");
    const created = await createAgent.mutateAsync({
      name: derivedName,
      scope,
      template_type: templateType,
      instructions: instr,
      greeting: `Hi! I'm your Fireflies demo voice agent for ${derivedName.toLowerCase()}. Ready to begin?`,
      voice_profile: "Nova (Neutral)",
      language: "English (US)",
      is_active: true,
    });
    setPromptInput("");
    setSelectedId(created.id);
    setSimOutput(null);
  };

  const handleSimulate = async (agent: VoiceAgentOut) => {
    await updateAgent.mutateAsync({
      id: agent.id,
      payload: { increment_demo_runs: true },
    });
    setSimOutput(
      `[Local Demo Simulation — No Live Telephony Call Placed]\nAgent (${agent.voice_profile}, ${agent.language}): "${agent.greeting}"\nObjective: ${agent.instructions}`,
    );
  };

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden bg-[#111111] lg:grid-cols-[260px_1fr]">
      {/* Left Sidebar (screenshot-134059) */}
      <aside className="flex flex-col border-b border-[#222222] bg-[#121212] p-3.5 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between text-xs font-semibold text-white">
          <span>Voice Agents</span>
          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[11px] text-[#A0A0A0]">
            {agentsQuery.data?.total ?? 0}
          </span>
        </div>

        {/* My agents | Team agents */}
        <div className="mt-3 grid grid-cols-2 rounded-lg bg-[#1B1B1B] p-0.5 text-xs">
          {(["my", "team"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setScope(s);
                setSelectedId(null);
              }}
              className={`rounded-md py-1.5 font-medium transition-colors ${
                scope === s ? "bg-[#262936] text-white" : "text-[#A0A0A0] hover:text-white"
              }`}
            >
              {s === "my" ? "My agents" : "Team agents"}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setSimOutput(null);
            }}
            className="inline-flex flex-1 items-center gap-1.5 rounded-lg border border-[#262626] bg-[#1A1A1A] px-2.5 py-1.5 text-xs font-medium text-violet-300 hover:bg-[#202020]"
          >
            <Plus className="h-3.5 w-3.5" />
            New agent
          </button>
        </div>

        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#707070]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter agents..."
            className="w-full rounded-lg border border-[#262626] bg-[#161616] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => {
                setSelectedId(agent.id);
                setSimOutput(null);
              }}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                selectedId === agent.id
                  ? "border-violet-500/50 bg-[#1B1C28] text-white"
                  : "border-transparent bg-[#161616] text-[#D4D4D4] hover:border-[#2B2B2B]"
              }`}
            >
              <div className="min-w-0">
                <div className="truncate font-medium">{agent.name}</div>
                <div className="mt-0.5 text-[10px] text-[#A0A0A0]">
                  {agent.voice_profile} · {agent.demo_runs_count} demo runs
                </div>
              </div>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  agent.is_active ? "bg-emerald-400" : "bg-[#4B5563]"
                }`}
              />
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content: Builder OR Selected Agent Configuration */}
      <div className="overflow-y-auto px-4 py-8 sm:px-8">
        {selectedAgent ? (
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-300">
                  Demo Voice Agent · Persisted in SQLite
                </span>
                <h1 className="mt-2 text-xl font-bold text-white">{selectedAgent.name}</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateAgent.mutate({
                      id: selectedAgent.id,
                      payload: { is_active: !selectedAgent.is_active },
                    })
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    selectedAgent.is_active
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border border-[#2E2E2E] bg-[#1A1A1A] text-[#A0A0A0]"
                  }`}
                >
                  {selectedAgent.is_active ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleSimulate(selectedAgent)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6237DC]"
                >
                  <Play className="h-3.5 w-3.5" />
                  Try Demo Script
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteAgent.mutateAsync(selectedAgent.id);
                    setSelectedId(null);
                  }}
                  aria-label={`Delete ${selectedAgent.name}`}
                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[#A0A0A0]">Voice Profile</label>
                  <select
                    value={selectedAgent.voice_profile}
                    onChange={(e) =>
                      updateAgent.mutate({
                        id: selectedAgent.id,
                        payload: { voice_profile: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-white"
                  >
                    <option value="Nova (Neutral)">Nova (Neutral)</option>
                    <option value="Aria (Warm)">Aria (Warm)</option>
                    <option value="Atlas (Direct)">Atlas (Direct)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[#A0A0A0]">Language</label>
                  <select
                    value={selectedAgent.language}
                    onChange={(e) =>
                      updateAgent.mutate({
                        id: selectedAgent.id,
                        payload: { language: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-white"
                  >
                    <option value="English (US)">English (US)</option>
                    <option value="English (UK)">English (UK)</option>
                    <option value="Spanish">Spanish</option>
                    <option value="German">German</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[#A0A0A0]">Opening Greeting</label>
                <textarea
                  rows={2}
                  defaultValue={selectedAgent.greeting}
                  onBlur={(e) =>
                    updateAgent.mutate({
                      id: selectedAgent.id,
                      payload: { greeting: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] p-3 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[#A0A0A0]">Agent Instructions</label>
                <textarea
                  rows={4}
                  defaultValue={selectedAgent.instructions}
                  onBlur={(e) =>
                    updateAgent.mutate({
                      id: selectedAgent.id,
                      payload: { instructions: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] p-3 text-white"
                />
              </div>
            </div>

            {simOutput && (
              <div className="whitespace-pre-line rounded-2xl border border-violet-500/35 bg-[#171825] p-4 text-xs leading-relaxed text-violet-100">
                {simOutput}
              </div>
            )}
          </div>
        ) : (
          /* Prompt Builder & 6 Template Cards (screenshot-134059) */
          <div className="mx-auto flex max-w-2xl flex-col items-center pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2B2B2B] bg-[#191B24] text-violet-400">
              <Bot className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-center text-2xl font-bold text-white">
              What should your voice agent do?
            </h1>

            <div className="mt-6 w-full overflow-hidden rounded-2xl border border-violet-500/35 bg-[#161616] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#262626] bg-[#1B1B29] px-4 py-2 text-[11px] text-[#B5B5B5]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                  Create a local demo voice agent script (no live telephony call placed)
                </span>
                <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#A0A0A0]">
                  Demo Mode
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleQuickCreate();
                }}
                className="p-4"
              >
                <textarea
                  rows={3}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Screen candidates for a remote sales role and score each one..."
                  className="w-full resize-none bg-transparent text-sm text-white placeholder-[#707070] focus:outline-none"
                />
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#707070]">
                    <Mic className="h-4 w-4" />
                    <span className="text-[11px]">Persists to SQLite</span>
                  </div>
                  <button
                    type="submit"
                    disabled={!promptInput.trim() || createAgent.isPending}
                    aria-label="Create voice agent"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white hover:bg-[#6237DC] disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* 6 Template Cards (3x2 grid from screenshot-134059) */}
            <div className="mt-5 grid w-full gap-2.5 sm:grid-cols-3">
              {TEMPLATES.map((tpl) => {
                const Icon = tpl.icon;
                return (
                  <button
                    key={tpl.type}
                    type="button"
                    onClick={() => void handleQuickCreate(tpl.prompt, tpl.type, tpl.title)}
                    className="flex items-center gap-3 rounded-xl border border-[#252525] bg-[#161616] p-3 text-left transition-colors hover:border-violet-500/45 hover:bg-[#191B25]"
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tpl.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{tpl.title}</div>
                      <div className="truncate text-[11px] text-[#A0A0A0]">{tpl.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
