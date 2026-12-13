"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  Code2,
  Cookie,
  Copy,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useBackendSettings, useUpdateBackendSettings } from "@/hooks/useMeetingsApi";
import {
  useDeleteTeamMember,
  useInviteTeamMember,
  useTeamMembers,
  useUpdateTeamMember,
} from "@/hooks/useDashboardApi";
import { ApiClientError } from "@/lib/api-client";
import type { MeetingPreferences } from "@/lib/workspace-store";

type SettingsScope = "personal" | "team";
type PersonalSection =
  | "recording"
  | "compliance"
  | "ai"
  | "knowledge"
  | "mcp"
  | "cookies";
type TeamSection = "team_recording" | "team_compliance" | "rules" | "teammates";

export default function WorkspaceSettingsPage() {
  const router = useRouter();
  const { state, updateState, completeOnboardingReward } = useWorkspace();
  const backendSettings = useBackendSettings();
  const updateBackend = useUpdateBackendSettings();

  const teamQuery = useTeamMembers();
  const inviteMember = useInviteTeamMember();
  const updateMember = useUpdateTeamMember();
  const deleteMember = useDeleteTeamMember();

  const [scope, setScope] = useState<SettingsScope>("personal");
  const [personalSection, setPersonalSection] = useState<PersonalSection>("recording");
  const [teamSection, setTeamSection] = useState<TeamSection>("team_recording");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qScope = params.get("scope");
    const qSection = params.get("section");
    if (qScope === "team") {
      setScope("team");
      if (
        qSection === "teammates" ||
        qSection === "rules" ||
        qSection === "team_compliance" ||
        qSection === "team_recording"
      ) {
        setTeamSection(qSection);
      }
    } else if (qScope === "personal") {
      setScope("personal");
    }
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Local interactive states for MCP/API demo key & Team invite
  const [showApiKey, setShowApiKey] = useState(false);
  const [demoApiKey, setDemoApiKey] = useState("ff_demo_local_8a92c4e1b0f7d3a6");
  const [copiedKey, setCopiedKey] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "admin" | "viewer">("member");
  const [newKbName, setNewKbName] = useState("");

  const serverData = backendSettings.data;
  const rawPrefs = (serverData?.meeting_prefs ?? {}) as Record<
    string,
    string | boolean | number | null | undefined
  >;
  const knowledgeBases: string[] = (() => {
    const raw = rawPrefs.knowledgeBasesJson;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.filter((v): v is string => typeof v === "string");
        }
      } catch {
        // Fallback to default demo collections
      }
    }
    return ["Sales", "Engineering Docs"];
  })();

  const effectivePrefs: MeetingPreferences = {
    unlimitedFreeTranscripts:
      (rawPrefs.unlimitedFreeTranscripts as boolean | undefined) ??
      state.meetingPrefs.unlimitedFreeTranscripts,
    joinRule:
      (rawPrefs.joinRule as MeetingPreferences["joinRule"] | undefined) ??
      state.meetingPrefs.joinRule,
    recapRecipients:
      (rawPrefs.recapRecipients as MeetingPreferences["recapRecipients"] | undefined) ??
      state.meetingPrefs.recapRecipients,
  };

  const getBoolPref = (key: string, fallback: boolean) =>
    typeof rawPrefs[key] === "boolean" ? (rawPrefs[key] as boolean) : fallback;
  const getStrPref = (key: string, fallback: string) =>
    typeof rawPrefs[key] === "string" ? (rawPrefs[key] as string) : fallback;

  const persistPrefPatch = async (patch: Record<string, string | boolean | number | null>) => {
    setSaveMessage(null);
    setErrorMsg(null);
    const merged: Record<string, string | boolean | number | null> = {
      ...effectivePrefs,
      ...Object.fromEntries(
        Object.entries(rawPrefs).filter(([, v]) => v !== undefined) as [
          string,
          string | boolean | number | null,
        ][],
      ),
      ...patch,
    };

    updateState((prev) => ({
      ...prev,
      meetingPrefs: {
        unlimitedFreeTranscripts: Boolean(merged.unlimitedFreeTranscripts),
        joinRule: (merged.joinRule as MeetingPreferences["joinRule"]) ?? prev.meetingPrefs.joinRule,
        recapRecipients:
          (merged.recapRecipients as MeetingPreferences["recapRecipients"]) ??
          prev.meetingPrefs.recapRecipients,
      },
      checklistCompletedIds: prev.checklistCompletedIds.includes("review_settings")
        ? prev.checklistCompletedIds
        : [...prev.checklistCompletedIds, "review_settings"],
    }));

    if (!serverData) return;
    try {
      await updateBackend.mutateAsync({
        expected_version: serverData.version,
        meeting_prefs: merged,
      });
      if (typeof patch.meetingLanguage === "string" && patch.meetingLanguage.trim()) {
        completeOnboardingReward("set_language", {
          status: "completed",
          detail: `Language preference saved: ${patch.meetingLanguage}`,
        });
      }
      setSaveMessage("Saved to SQLite (/api/v1/settings)");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : "Failed to persist settings to backend.",
      );
    }
  };

  const personalNav: { id: PersonalSection; label: string; icon: typeof Video }[] = [
    { id: "recording", label: "Recording & Privacy", icon: Video },
    { id: "compliance", label: "Compliance Notification", icon: Bell },
    { id: "ai", label: "AI Settings", icon: Sparkles },
    { id: "knowledge", label: "Knowledge Base", icon: BookOpen },
    { id: "mcp", label: "MCP & API", icon: Code2 },
    { id: "cookies", label: "Cookies", icon: Cookie },
  ];

  const teamNav: { id: TeamSection; label: string; icon: typeof Video }[] = [
    { id: "team_recording", label: "Recording & Privacy", icon: Video },
    { id: "team_compliance", label: "Compliance Notification", icon: Bell },
    { id: "rules", label: "Rules", icon: Settings },
    { id: "teammates", label: "Teammates and groups", icon: Users },
  ];

  return (
    <div id="bots" className="grid h-full grid-cols-1 overflow-hidden bg-[#111111] lg:grid-cols-[240px_1fr]">
      {/* Dedicated Settings Sub-Navigation Sidebar (screenshots 133559–133836) */}
      <aside className="flex flex-col justify-between border-b border-[#222222] bg-[#121212] p-4 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#A0A0A0]">
            <Link href="/dashboard" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>

          <div className="mt-3">
            <div className="truncate text-xs font-semibold text-white">
              {state.session?.userEmail ?? "alex.morgan@demo.fireflies.local"}
            </div>
            <div className="text-[11px] text-emerald-400">Free Plan</div>
          </div>

          {/* Personal | Team Switcher */}
          <div className="mt-3 grid grid-cols-2 rounded-lg bg-[#1B1B1B] p-0.5 text-xs">
            {(["personal", "team"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`rounded-md py-1.5 font-medium capitalize transition-colors ${
                  scope === s ? "bg-[#262936] text-white" : "text-[#A0A0A0] hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <nav className="mt-4 space-y-1 text-xs">
            {scope === "personal"
              ? personalNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPersonalSection(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        personalSection === item.id
                          ? "bg-[#202020] font-medium text-white"
                          : "text-[#B5B5B5] hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-[#A0A0A0]" />
                      {item.label}
                    </button>
                  );
                })
              : teamNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTeamSection(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        teamSection === item.id
                          ? "bg-[#202020] font-medium text-white"
                          : "text-[#B5B5B5] hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-[#A0A0A0]" />
                      {item.label}
                    </button>
                  );
                })}
          </nav>
        </div>

        <div className="mt-6 space-y-1.5 border-t border-[#222222] pt-3 text-xs">
          <Link
            href="/plan"
            className="ff-interactive flex items-center justify-between rounded-[10px] bg-[#19142B] px-2.5 py-2 font-medium text-violet-200 hover:bg-[#231B3D]"
          >
            <span>Plan &amp; Account</span>
            <span className="text-[10px] text-emerald-300">Free</span>
          </Link>
        </div>
      </aside>

      {/* Main Settings Canvas */}
      <div className="overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Search Settings Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#707070]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings..."
                className="w-full rounded-xl border border-[#262626] bg-[#161616] py-2 pl-9 pr-3 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
              />
            </div>
            {serverData && (
              <span className="shrink-0 text-[11px] text-[#707070]">SQLite v{serverData.version}</span>
            )}
          </div>

          {saveMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
              {saveMessage}
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center justify-between rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
              <span>{errorMsg}</span>
              <button type="button" onClick={() => void backendSettings.refetch()} className="underline">
                Reload latest
              </button>
            </div>
          )}

          {/* PERSONAL -> RECORDING & PRIVACY (screenshot-133559 / 133607) */}
          {scope === "personal" && personalSection === "recording" && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">Recording &amp; Privacy</h1>
              <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-white">Auto-record meetings</div>
                    <div className="mt-0.5 text-[#A0A0A0]">
                      Enable unlimited free transcripts with Join-All and Share-All defaults.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={effectivePrefs.unlimitedFreeTranscripts}
                    onClick={() =>
                      void persistPrefPatch({
                        unlimitedFreeTranscripts: !effectivePrefs.unlimitedFreeTranscripts,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      effectivePrefs.unlimitedFreeTranscripts ? "bg-[#7045EA]" : "bg-[#2C2F3E]"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                        effectivePrefs.unlimitedFreeTranscripts ? "translate-x-[22px]" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="mb-1.5 block text-[#A0A0A0]">Meetings Fireflies will join</label>
                  <select
                    aria-label="Meetings Fireflies will join"
                    value={effectivePrefs.joinRule}
                    onChange={(e) => void persistPrefPatch({ joinRule: e.target.value })}
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  >
                    <option value="all_web_conf">Record all calendar events with a meeting link</option>
                    <option value="owned_only">Only meetings I own</option>
                    <option value="manual_only">Only when I invite fred@fireflies.ai</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[#A0A0A0]">Send meeting recaps to</label>
                  <select
                    aria-label="Send meeting recaps to"
                    value={effectivePrefs.recapRecipients}
                    onChange={(e) => void persistPrefPatch({ recapRecipients: e.target.value })}
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  >
                    <option value="everyone_on_invite">Everyone on the calendar invite</option>
                    <option value="teammates_only">Teammates only</option>
                    <option value="only_me">Only me</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[#A0A0A0]">Interface language</label>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2">
                    <span className="text-[12px] text-[#8E8E98]">
                      Applies across workspace, menus, AskFred &amp; date formatting
                    </span>
                    <LanguageSelector variant="dropdown" align="right" />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[#A0A0A0]">Meeting language</label>
                  <select
                    aria-label="Meeting language"
                    value={getStrPref("meetingLanguage", "English (Global)")}
                    onChange={(e) => void persistPrefPatch({ meetingLanguage: e.target.value })}
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  >
                    <option value="English (Global)">English (Global)</option>
                    <option value="English (US)">English (US)</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[#A0A0A0]">Notetaker bot name</label>
                  <input
                    type="text"
                    defaultValue={getStrPref("notetakerName", "Fireflies.ai Notetaker")}
                    onBlur={(e) => void persistPrefPatch({ notetakerName: e.target.value })}
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Onboarding Reset */}
              <div className="flex items-center justify-between rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                <div>
                  <div className="font-semibold text-white">Re-run 5-Step Onboarding</div>
                  <div className="mt-0.5 text-[#A0A0A0]">
                    Revisit feature selection, role/title, and demo tool connectors.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateState((prev) => ({ ...prev, onboardingStep: 1, onboardingCompleted: false }));
                    router.push("/onboarding");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#303030] px-3 py-1.5 text-white hover:bg-white/5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restart
                </button>
              </div>
            </div>
          )}

          {/* PERSONAL -> COMPLIANCE NOTIFICATION (screenshot-133616) */}
          {scope === "personal" && personalSection === "compliance" && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">Compliance Notification</h1>
              <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                {(
                  [
                    {
                      key: "notifyParticipantsEmail",
                      title: "Notify participants via email",
                      desc: "Notify all participants 1 hour before a meeting that Fireflies will record it.",
                      fallback: false,
                    },
                    {
                      key: "meetingChatNotification",
                      title: "Meeting chat notification",
                      desc: "Send a message in the meeting chat to let attendees know the meeting is being recorded.",
                      fallback: true,
                    },
                    {
                      key: "meetingEndNotification",
                      title: "Meeting end notification",
                      desc: "Get a chat notification when your meeting approaches the recording time limit.",
                      fallback: true,
                    },
                  ] as const
                ).map((item) => {
                  const enabled = getBoolPref(item.key, item.fallback);
                  return (
                    <div key={item.key} className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-white">{item.title}</div>
                        <div className="mt-0.5 text-[#A0A0A0]">{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => void persistPrefPatch({ [item.key]: !enabled })}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? "bg-[#7045EA]" : "bg-[#2C2F3E]"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                            enabled ? "translate-x-[22px]" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PERSONAL -> AI SETTINGS (screenshot-133638) */}
          {scope === "personal" && personalSection === "ai" && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">AI Settings</h1>
              <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                <div>
                  <label className="mb-1.5 block font-semibold text-white">
                    Who can access your AI Skills
                  </label>
                  <select
                    value={getStrPref("aiSkillsAccess", "Only me")}
                    onChange={(e) => void persistPrefPatch({ aiSkillsAccess: e.target.value })}
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  >
                    <option value="Only me">Only me</option>
                    <option value="Workspace admins">Workspace admins</option>
                    <option value="All teammates">All teammates</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block font-semibold text-white">
                    Default summary template for meetings
                  </label>
                  <select
                    value={getStrPref("defaultSummaryTemplate", "General Summary")}
                    onChange={(e) =>
                      void persistPrefPatch({ defaultSummaryTemplate: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                  >
                    <option value="General Summary">General Summary</option>
                    <option value="Engineering Sprint">Engineering Sprint</option>
                    <option value="Sales MEDDIC">Sales MEDDIC</option>
                    <option value="Executive Brief">Executive Brief</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* PERSONAL -> KNOWLEDGE BASE (screenshot-133651) */}
          {scope === "personal" && personalSection === "knowledge" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-sm font-semibold text-white">Knowledge Base</h1>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const trimmed = newKbName.trim();
                  if (!trimmed || knowledgeBases.includes(trimmed)) return;
                  await persistPrefPatch({
                    knowledgeBasesJson: JSON.stringify([...knowledgeBases, trimmed]),
                  });
                  setNewKbName("");
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newKbName}
                  onChange={(e) => setNewKbName(e.target.value)}
                  placeholder="New knowledge base name..."
                  className="flex-1 rounded-lg border border-[#2E2E2E] bg-[#161616] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#7045EA] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6237DC]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create
                </button>
              </form>
              <div className="space-y-2">
                {knowledgeBases.map((kb) => (
                  <div
                    key={kb}
                    className="flex items-center justify-between rounded-xl border border-[#252525] bg-[#161616] p-4 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-white">{kb}</div>
                        <div className="text-[11px] text-[#A0A0A0]">Persisted in SQLite settings</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void persistPrefPatch({
                          knowledgeBasesJson: JSON.stringify(
                            knowledgeBases.filter((item) => item !== kb),
                          ),
                        })
                      }
                      aria-label={`Remove knowledge base ${kb}`}
                      className="rounded-lg p-1.5 text-[#808080] hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PERSONAL -> MCP & API (screenshot-133704) */}
          {scope === "personal" && personalSection === "mcp" && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">MCP &amp; Developer API</h1>
              <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                <div>
                  <div className="font-semibold text-white">Local FastAPI OpenAPI Endpoint</div>
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#2B2B2B] bg-[#101010] px-3 py-2 font-mono text-[#D4D4D4]">
                    <span className="flex-1 truncate">http://127.0.0.1:8000/api/v1</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          void navigator.clipboard.writeText("http://127.0.0.1:8000/api/v1");
                        }
                        setCopiedKey(true);
                        window.setTimeout(() => setCopiedKey(false), 1500);
                      }}
                      className="text-[#A0A0A0] hover:text-white"
                    >
                      {copiedKey ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-white">Demo API Key (Session-Only Placeholder)</div>
                  <p className="mt-1 text-[11px] text-[#808080]">
                    Synthetic placeholder for UI demonstration only. Real AI provider keys live exclusively in backend/.env and are never exposed or stored in browser settings.
                  </p>
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#2B2B2B] bg-[#101010] px-3 py-2 font-mono text-[#D4D4D4]">
                    <span className="flex-1 truncate">
                      {showApiKey ? demoApiKey : "••••••••••••••••••••••••••••"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      aria-label="Toggle API key visibility"
                      className="text-[#A0A0A0] hover:text-white"
                    >
                      {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDemoApiKey(`ff_demo_local_${Math.random().toString(16).slice(2, 18)}`)
                      }
                      aria-label="Regenerate demo API key"
                      className="text-[#A0A0A0] hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PERSONAL -> COOKIES (screenshot-133714) */}
          {scope === "personal" && personalSection === "cookies" && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">Cookies &amp; Privacy</h1>
              <div className="space-y-3 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">Functionality and Security</div>
                    <div className="text-[#A0A0A0]">Core application session and workspace state.</div>
                  </div>
                  <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                    Always On
                  </span>
                </div>
                {(["analyticsCookies", "personalizationCookies"] as const).map((k) => {
                  const val = getBoolPref(k, false);
                  return (
                    <div key={k} className="flex items-center justify-between pt-2">
                      <div className="font-medium capitalize text-white">
                        {k.replace(/([A-Z])/g, " $1")}
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={val}
                        onClick={() => void persistPrefPatch({ [k]: !val })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          val ? "bg-[#7045EA]" : "bg-[#2C2F3E]"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                            val ? "translate-x-[22px]" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TEAM -> RECORDING & PRIVACY / COMPLIANCE (screenshots 01, 133728, 133736, 133745) */}
          {scope === "team" && (teamSection === "team_recording" || teamSection === "team_compliance") && (
            <div className="space-y-4">
              <h1 className="text-sm font-semibold text-white">
                Team {teamSection === "team_recording" ? "Recording & Privacy Policies" : "Compliance Policies"}
              </h1>
              <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#161616] p-5 text-xs">
                {(teamSection === "team_recording"
                  ? [
                      { key: "teamAutoRecord", label: "Auto-record meetings" },
                      { key: "teamPublicAccess", label: "Public meeting access" },
                      { key: "teamRecapEmail", label: "Meeting recap email" },
                      { key: "teamRecordingRules", label: "Record and restriction rules" },
                    ]
                  : [
                      { key: "teamComplianceEmail", label: "Notify participants via email" },
                      { key: "teamComplianceChat", label: "Meeting chat notification" },
                    ]
                ).map((policy) => (
                  <div key={policy.key}>
                    <label className="mb-1.5 block font-semibold text-white">{policy.label}</label>
                    <select
                      value={getStrPref(policy.key, "Allow teammates to choose")}
                      onChange={(e) => void persistPrefPatch({ [policy.key]: e.target.value })}
                      className="w-full rounded-lg border border-[#2E2E2E] bg-[#101010] px-3 py-2 text-white"
                    >
                      <option value="Allow teammates to choose">Allow teammates to choose</option>
                      <option value="Always enabled for workspace">Always enabled for workspace</option>
                      <option value="Disabled across workspace">Disabled across workspace</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEAM -> RULES (screenshot-133829) */}
          {scope === "team" && teamSection === "rules" && (
            <div className="rounded-2xl border border-[#252525] bg-[#161616] p-8 text-center">
              <h1 className="text-[16px] font-semibold text-[#F2F2F2]">
                Automate what happens after every meeting
              </h1>
              <p className="mx-auto mt-2 max-w-md text-xs text-[#A0A0A0]">
                Create rules to route meetings to channels, share them with teams, or apply privacy
                defaults based on meeting metadata.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  href="/plan"
                  className="rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6237DC]"
                >
                  View Plan Comparison (Info)
                </Link>
              </div>
            </div>
          )}

          {/* TEAM -> TEAMMATES AND GROUPS (screenshot-133836) */}
          {scope === "team" && teamSection === "teammates" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-sm font-semibold text-white">
                  Teammates ({teamQuery.data?.total ?? 0})
                </h1>
                <span className="text-[11px] text-[#A0A0A0]">Persisted in SQLite</span>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!inviteEmail.trim()) return;
                  setErrorMsg(null);
                  try {
                    await inviteMember.mutateAsync({ email: inviteEmail.trim(), role: inviteRole });
                    completeOnboardingReward("invite_teammate", {
                      status: "completed",
                      detail: "Local demo teammate invitation recorded (no external email sent)",
                    });
                    setInviteEmail("");
                    setSaveMessage(
                      "Local demo teammate invitation recorded in SQLite (no external email was sent).",
                    );
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : "Failed to invite teammate.");
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.demo"
                  className="flex-1 rounded-lg border border-[#2E2E2E] bg-[#161616] px-3 py-2 text-xs text-white"
                />
                <select
                  aria-label="New teammate role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as "member" | "admin" | "viewer")}
                  className="rounded-lg border border-[#2E2E2E] bg-[#161616] px-2.5 py-2 text-xs text-white"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="viewer">Viewer</option>
                </select>
                <button
                  type="submit"
                  disabled={inviteMember.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6237DC]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Invite Teammate
                </button>
              </form>

              <div className="space-y-2">
                {(teamQuery.data?.items ?? []).map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#252525] bg-[#161616] p-3.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{member.name}</span>
                        <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-teal-300">
                          {member.role}
                        </span>
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] capitalize text-[#A0A0A0]">
                          {member.status}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#A0A0A0]">
                        {member.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Role for ${member.name}`}
                        value={member.role}
                        onChange={(e) =>
                          updateMember.mutate({
                            id: member.id,
                            payload: { role: e.target.value as "admin" | "member" | "viewer" },
                          })
                        }
                        className="rounded border border-[#2E2E2E] bg-[#101010] px-2 py-1 text-[11px] text-white"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          setErrorMsg(null);
                          try {
                            await deleteMember.mutateAsync(member.id);
                          } catch (err) {
                            setErrorMsg(err instanceof Error ? err.message : "Cannot remove member.");
                          }
                        }}
                        aria-label={`Remove ${member.name}`}
                        className="rounded p-1.5 text-[#707070] hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
