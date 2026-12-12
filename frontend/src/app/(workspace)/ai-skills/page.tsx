"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Lock,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { SlackIcon } from "@/components/ui/BrandIcons";
import {
  type AISkillOut,
  type AISkillRunResult,
  useAISkills,
  useCreateAISkill,
  useDeleteAISkill,
  useRunAISkill,
  useUpdateAISkill,
} from "@/hooks/useDashboardApi";
import {
  type AISkillPreviewResponse,
  usePreviewAISkill,
} from "@/hooks/useCompare3Api";
import {
  useBackendSettings,
  useMeetingsList,
  useUpdateBackendSettings,
} from "@/hooks/useMeetingsApi";

const CATEGORIES = ["All", "Engineering", "Sales", "Product", "Healthcare", "Education"];
const SKILL_PREFS_KEY = "compare3_skill_prefs_json";

interface SkillLocalPref {
  trigger: "after_every_meeting" | "selected_meetings" | "manual";
  privacy: "only_me" | "team_demo";
  output: "workspace_notes" | "slack_demo" | "email_demo";
}

function parseSkillPrefs(raw: unknown): Record<string, SkillLocalPref> {
  if (typeof raw !== "string" || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function AISkillsPage() {
  const [tab, setTab] = useState<"discover" | "active" | "feed">("discover");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [bannerOpen, setBannerOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Two-Step Creation Wizard state (COMPARE3/AA.png)
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [wizardPrompt, setWizardPrompt] = useState("");
  const [wizardMeetingIds, setWizardMeetingIds] = useState<string[]>([]);
  const [wizardPreview, setWizardPreview] = useState<AISkillPreviewResponse | null>(null);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Engineering");
  const [formDesc, setFormDesc] = useState("");
  const [formTrigger, setFormTrigger] = useState<SkillLocalPref["trigger"]>("after_every_meeting");
  const [formPrivacy, setFormPrivacy] = useState<SkillLocalPref["privacy"]>("only_me");
  const [formOutput, setFormOutput] = useState<SkillLocalPref["output"]>("workspace_notes");

  // Full Two-Column Skill Detail / Setup Modal state (COMPARE3/Untitled.55png.png)
  const [detailSkill, setDetailSkill] = useState<AISkillOut | null>(null);
  const [detailTab, setDetailTab] = useState<"setup" | "output">("setup");
  const [scheduleCalloutOpen, setScheduleCalloutOpen] = useState(true);
  const [detailEditMode, setDetailEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("Engineering");
  const [editDesc, setEditDesc] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [detailPreviewMeetingId, setDetailPreviewMeetingId] = useState("");
  const [detailPreviewResult, setDetailPreviewResult] = useState<AISkillPreviewResponse | null>(null);

  // Inline Try Skill state (on Discover card)
  const [runMeetingId, setRunMeetingId] = useState("");
  const [runResult, setRunResult] = useState<AISkillRunResult | null>(null);

  const skillsQuery = useAISkills({
    category: tab === "discover" ? category : undefined,
    enabledOnly: tab === "active",
    q: search,
  });
  const meetingsQuery = useMeetingsList({ page: 1, page_size: 20 });
  const backendSettings = useBackendSettings();
  const updateBackendSettings = useUpdateBackendSettings();
  const createSkill = useCreateAISkill();
  const updateSkill = useUpdateAISkill();
  const deleteSkill = useDeleteAISkill();
  const runSkill = useRunAISkill();
  const previewSkill = usePreviewAISkill();

  const items = skillsQuery.data?.items ?? [];
  const enabledCount = skillsQuery.data?.enabled_count ?? 0;
  const activeSkill = items.find((s) => s.id === selectedId) ?? items[0] ?? null;
  const meetings = meetingsQuery.data?.items ?? [];
  const skillPrefsMap = parseSkillPrefs(backendSettings.data?.meeting_prefs?.[SKILL_PREFS_KEY]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const persistSkillPref = (skillId: string, patch: Partial<SkillLocalPref>) => {
    const current = backendSettings.data;
    if (!current) return;
    const prev: SkillLocalPref = skillPrefsMap[skillId] ?? {
      trigger: "after_every_meeting",
      privacy: "only_me",
      output: "workspace_notes",
    };
    const nextMap = { ...skillPrefsMap, [skillId]: { ...prev, ...patch } };
    updateBackendSettings.mutate({
      expected_version: current.version,
      meeting_prefs: {
        ...current.meeting_prefs,
        [SKILL_PREFS_KEY]: JSON.stringify(nextMap),
      },
    });
  };

  const openWizard = () => {
    setWizardStep(1);
    setWizardPrompt("");
    setWizardMeetingIds([]);
    setWizardPreview(null);
    setWizardError(null);
    setFormName("");
    setFormCategory("Engineering");
    setFormDesc("");
    setFormTrigger("after_every_meeting");
    setFormPrivacy("only_me");
    setFormOutput("workspace_notes");
    setWizardOpen(true);
  };

  const openDetailModal = (skill: AISkillOut) => {
    setDetailSkill(skill);
    setDetailTab("setup");
    setDetailEditMode(false);
    setEditName(skill.name);
    setEditCategory(skill.category);
    setEditDesc(skill.description);
    setEditPrompt(skill.prompt_template);
    setDetailPreviewMeetingId(meetings[0]?.id ?? "");
    setDetailPreviewResult(null);
  };

  const handleWizardPreview = async () => {
    setWizardError(null);
    if (!wizardPrompt.trim()) {
      setWizardError("Describe what the skill should do before previewing.");
      return;
    }
    if (wizardMeetingIds.length < 2) {
      setWizardError("Select at least 2 persisted meetings to preview notes.");
      return;
    }
    try {
      const res = await previewSkill.mutateAsync({
        prompt: wizardPrompt.trim(),
        meeting_ids: wizardMeetingIds,
      });
      setWizardPreview(res);
    } catch (err) {
      setWizardError(err instanceof Error ? err.message : "Unable to generate preview notes.");
    }
  };

  const handleWizardNext = () => {
    setWizardError(null);
    if (wizardPrompt.trim().length < 3) {
      setWizardError("Please enter skill instructions before continuing to Step 2.");
      return;
    }
    if (!formDesc.trim()) {
      setFormDesc(wizardPrompt.trim().slice(0, 180));
    }
    setWizardStep(2);
  };

  const handleWizardCreate = async () => {
    setWizardError(null);
    if (formName.trim().length < 2) {
      setWizardError("Skill name must be at least 2 characters.");
      return;
    }
    try {
      const created = await createSkill.mutateAsync({
        name: formName.trim(),
        category: formCategory,
        description: formDesc.trim() || wizardPrompt.trim().slice(0, 200),
        prompt_template: wizardPrompt.trim(),
        icon_color: "#7C4DFF",
        is_enabled: true,
      });
      persistSkillPref(created.id, {
        trigger: formTrigger,
        privacy: formPrivacy,
        output: formOutput,
      });
      setSelectedId(created.id);
      setWizardOpen(false);
      showToast(`Created "${created.name}" skill in SQLite.`);
    } catch (err) {
      setWizardError(err instanceof Error ? err.message : "Failed to create skill.");
    }
  };

  const handleSaveDetailEdit = async () => {
    if (!detailSkill || editName.trim().length < 2) return;
    const updated = await updateSkill.mutateAsync({
      id: detailSkill.id,
      payload: {
        name: editName.trim(),
        category: editCategory,
        description: editDesc.trim(),
        prompt_template: editPrompt.trim(),
      },
    });
    setDetailSkill(updated);
    setDetailEditMode(false);
    showToast(`Saved changes to "${updated.name}".`);
  };

  const handleDetailPreview = async () => {
    if (!detailSkill) return;
    const mid = detailPreviewMeetingId || meetings[0]?.id;
    if (!mid) return;
    const res = await previewSkill.mutateAsync({
      prompt: detailSkill.prompt_template || detailSkill.description || detailSkill.name,
      meeting_ids: [mid],
    });
    setDetailPreviewResult(res);
  };

  const handleToggle = (skill: AISkillOut) => {
    const next = !skill.is_enabled;
    updateSkill.mutate(
      { id: skill.id, payload: { is_enabled: next } },
      {
        onSuccess: (updated) => {
          if (detailSkill?.id === updated.id) setDetailSkill(updated);
          showToast(`${updated.name} skill is now ${next ? "enabled" : "disabled"}.`);
        },
      },
    );
  };

  const handleTrySkill = async (skill: AISkillOut) => {
    const targetMeetingId = runMeetingId || meetings[0]?.id;
    if (!targetMeetingId) {
      showToast("Import or create a meeting first to run this skill.");
      return;
    }
    const res = await runSkill.mutateAsync({ id: skill.id, meetingId: targetMeetingId });
    setRunResult(res);
  };

  const detailPref: SkillLocalPref = detailSkill
    ? (skillPrefsMap[detailSkill.id] ?? {
        trigger: "after_every_meeting",
        privacy: "only_me",
        output: "workspace_notes",
      })
    : { trigger: "after_every_meeting", privacy: "only_me", output: "workspace_notes" };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#0B0B0B] text-[#E5E7EB]">
      {/* Promo Ribbon */}
      {bannerOpen && (
        <div className="flex items-center justify-between gap-2 border-b border-[#251E3F] bg-[#151125] px-6 py-2 text-[12px] text-violet-200">
          <div className="mx-auto flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            <span>
              Meet AI Skills — Automate meeting insights, follow-ups, and reports using persisted transcripts.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Dismiss AI Skills banner"
            className="text-violet-300/70 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header Tabs + Create Skill CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222226] px-6 py-3">
        <div className="flex items-center gap-6 text-[13px] font-medium">
          {(
            [
              ["discover", "Discover"],
              ["active", `Active Skills (${enabledCount})`],
              ["feed", "Feed"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`border-b-2 pb-1.5 pt-1 transition-colors ${
                tab === id
                  ? "border-[#7045EA] text-white"
                  : "border-transparent text-[#8E8E98] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openWizard}
          className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#7045EA] px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#5F35D8]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create Skill</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {tab === "feed" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-white">Recent Skill Executions</h2>
              <span className="text-[12px] text-[#8E8E98]">Grounded on SQLite transcripts</span>
            </div>
            {runResult ? (
              <div className="rounded-[14px] border border-[#26262A] bg-[#141416] p-5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-violet-300">
                    {runResult.skill_name} · {runResult.meeting_title}
                  </span>
                  <span className="rounded bg-white/5 px-2 py-0.5 text-[10.5px] text-[#9A9AA4]">
                    {runResult.generator}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-[13px] text-[#D4D4DC]">
                  {runResult.highlights.map((h, i) => (
                    <li key={i} className="rounded-[9px] bg-[#1B1B1F] px-3 py-2">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-[14px] border border-[#242428] bg-[#141416] p-8 text-center text-[13px] text-[#8E8E98]">
                No skill executions recorded in this session yet. Select a skill in Discover and click{" "}
                <span className="font-medium text-white">Try Skill</span> or open its setup view to preview notes.
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[310px_1fr]">
            {/* Left Directory Column (Reference Untitled88.png) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter AI skills by category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex-1 rounded-[9px] border border-[#26262A] bg-[#141416] px-3 py-2 text-[12.5px] text-white focus:border-[#7045EA] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex flex-1 items-center gap-1.5 rounded-[9px] border border-[#26262A] bg-[#141416] px-2.5 py-2">
                  <Search className="h-3.5 w-3.5 text-[#7A7A84]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-full bg-transparent text-[12.5px] text-white placeholder-[#70707A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {items.map((skill) => {
                  const selected = activeSkill?.id === skill.id;
                  return (
                    <div
                      key={skill.id}
                      onClick={() => setSelectedId(skill.id)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border p-3.5 transition-colors ${
                        selected
                          ? "border-[#7045EA]/60 bg-[#181428]"
                          : "border-[#222226] bg-[#141416] hover:border-[#303038] hover:bg-[#19191D]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px]"
                          style={{
                            backgroundColor: `${skill.icon_color}22`,
                            color: skill.icon_color,
                          }}
                        >
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-white">
                            {skill.name}
                          </div>
                          <div className="truncate text-[11px] text-[#7A7A84]">
                            {skill.author} · {skill.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-[#8E8E98]">
                          <Zap className="h-3 w-3" />
                          {skill.usage_count}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={skill.is_enabled}
                          aria-label={`Toggle ${skill.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggle(skill);
                          }}
                          className={`relative h-5 w-9 rounded-full transition-colors ${
                            skill.is_enabled ? "bg-[#7045EA]" : "bg-[#2C2C34]"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              skill.is_enabled ? "left-[18px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <div className="rounded-[12px] border border-[#222226] bg-[#141416] p-6 text-center text-[12.5px] text-[#8E8E98]">
                    No skills match your filter.
                  </div>
                )}
              </div>
            </div>

            {/* Right Detail Card + Slack Integration Strip (Reference Untitled88.png) */}
            <div className="space-y-4">
              {activeSkill && (
                <div className="rounded-[16px] border border-[#242428] bg-[#141416] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-[12px]"
                      style={{
                        backgroundColor: `${activeSkill.icon_color}24`,
                        color: activeSkill.icon_color,
                      }}
                    >
                      <Sparkles className="h-6 w-6" />
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(
                            `${window.location.origin}/ai-skills?skill=${activeSkill.slug}`,
                          );
                          setCopiedId(activeSkill.id);
                          window.setTimeout(() => setCopiedId(null), 1800);
                        }}
                        className="inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#9A9AA4] hover:bg-white/[0.05] hover:text-white"
                      >
                        {copiedId === activeSkill.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedId === activeSkill.id ? "Copied" : "Copy Link"}
                      </button>
                      {activeSkill.is_custom && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteSkill.mutate(activeSkill.id);
                            setSelectedId(null);
                            showToast(`Deleted "${activeSkill.name}".`);
                          }}
                          aria-label={`Delete ${activeSkill.name}`}
                          className="rounded-[8px] border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-4 text-[18px] font-semibold text-white">{activeSkill.name}</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#A8A8B2]">
                    {activeSkill.description}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-[12px] text-[#8E8E98]">
                    <span>By {activeSkill.author}</span>
                    <span>·</span>
                    <span>{activeSkill.category}</span>
                    <span>·</span>
                    <span>
                      {activeSkill.usage_count} persisted run
                      {activeSkill.usage_count === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggle(activeSkill)}
                      className={`rounded-[9px] px-4 py-2 text-[12.5px] font-medium transition-colors ${
                        activeSkill.is_enabled
                          ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          : "bg-[#7045EA] text-white hover:bg-[#5F35D8]"
                      }`}
                    >
                      {activeSkill.is_enabled ? "Enabled ✓" : "Enable"}
                    </button>

                    <button
                      type="button"
                      disabled={runSkill.isPending}
                      onClick={() => void handleTrySkill(activeSkill)}
                      className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#2C2C34] bg-[#1B1B1F] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#24242A] disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5 text-[#9B7EF5]" />
                      {runSkill.isPending ? "Running..." : "Try Skill"}
                    </button>

                    <button
                      type="button"
                      onClick={() => openDetailModal(activeSkill)}
                      className="ml-auto rounded-[9px] border border-[#2C2C34] px-3.5 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05] hover:text-white"
                    >
                      Setup &amp; Preview
                    </button>
                  </div>

                  {/* Meeting picker for quick Try Skill */}
                  {meetings.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#222226] pt-4 text-[12px]">
                      <span className="text-[#8E8E98]">Run against meeting:</span>
                      <select
                        aria-label="Meeting to test AI skill against"
                        value={runMeetingId || meetings[0]?.id || ""}
                        onChange={(e) => setRunMeetingId(e.target.value)}
                        className="rounded-[8px] border border-[#26262A] bg-[#0D0D0F] px-2.5 py-1.5 text-[12px] text-white"
                      >
                        {meetings.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {runResult && runResult.skill_id === activeSkill.id && (
                    <div className="mt-4 rounded-[12px] border border-[#7045EA]/35 bg-[#171226] p-4">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="font-semibold text-violet-300">
                          Skill Output · {runResult.meeting_title}
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-violet-200">
                          {runResult.generator}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-[12.5px] text-[#E5E5EC]">
                        {runResult.highlights.map((h, i) => (
                          <li key={i} className="leading-relaxed">
                            • {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Slack Callout Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#222226] bg-[#141416] p-4">
                <div className="flex items-center gap-3 text-[12.5px]">
                  <SlackIcon className="h-5 w-5" />
                  <div>
                    <span className="font-medium text-white">Get insights on Slack</span>
                    <span className="text-[#8E8E98]">
                      {" "}
                      — Configure demo skill delivery in your Slack workspace.
                    </span>
                  </div>
                </div>
                <Link
                  href="/integrations/slack"
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#9B7EF5] hover:text-white"
                >
                  Connect
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* TWO-STEP AI SKILL CREATION WIZARD (COMPARE3/AA.png)                 */}
      {/* =================================================================== */}
      {wizardOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create AI Skill Wizard"
          onClick={() => setWizardOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[16px] border border-[#26262A] bg-[#141416] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {wizardStep === 1 ? (
              <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[340px_1fr]">
                {/* Left Panel — Step 1 */}
                <div className="flex flex-col justify-between border-b border-[#222226] bg-[#111113] p-6 md:border-b-0 md:border-r">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-amber-500/20 text-amber-300">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <span className="text-[13.5px] font-medium text-[#E5E5EC]">
                        {formName.trim() || "Untitled"}
                      </span>
                    </div>

                    <h2 className="mt-8 text-[19px] font-semibold leading-snug text-white">
                      What Would You Like To Do?
                    </h2>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#8E8E98]">
                      Describe what the skill should do. The clearer your prompt, the better the results.
                    </p>

                    <textarea
                      rows={5}
                      value={wizardPrompt}
                      onChange={(e) => {
                        setWizardPrompt(e.target.value);
                        if (wizardError) setWizardError(null);
                      }}
                      placeholder="Create a Skill that..."
                      aria-label="Create a Skill prompt"
                      className="mt-5 w-full rounded-[11px] border border-[#7045EA]/55 bg-[#16161A] p-3.5 text-[13px] text-[#F2F2F2] placeholder-[#70707A] focus:border-[#7045EA] focus:outline-none"
                    />

                    {wizardError && (
                      <div
                        role="alert"
                        className="mt-3 flex items-start gap-1.5 rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[11.5px] text-rose-200"
                      >
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{wizardError}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#202024] pt-4">
                    <span className="text-[12px] text-[#7A7A84]">1 of 2</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWizardOpen(false)}
                        className="rounded-[9px] border border-[#2A2A30] px-3.5 py-1.5 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleWizardNext}
                        className="rounded-[9px] bg-[#7045EA] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Panel — Meeting Selector & Live Preview Notes */}
                <div className="flex flex-col p-6">
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => setWizardOpen(false)}
                      aria-label="Close wizard"
                      className="rounded-lg p-1 text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mx-auto mt-2 flex w-full max-w-md flex-col items-center text-center">
                    <Sparkles className="h-5 w-5 text-[#8E8E98]" />
                    <h3 className="mt-2.5 text-[15px] font-medium text-[#F2F2F2]">
                      Select at least 2 meetings to preview notes
                    </h3>
                    <p className="mt-1 text-[12px] text-[#8E8E98]">
                      Refine your instructions based on actual persisted meeting transcripts.
                    </p>
                  </div>

                  {/* Persisted Meetings Multi-Selector */}
                  <div className="mt-4 max-h-40 space-y-1.5 overflow-y-auto rounded-[11px] border border-[#242428] bg-[#0F0F11] p-2.5">
                    {meetings.length === 0 ? (
                      <div className="py-4 text-center text-[12px] text-[#7A7A84]">
                        No persisted meetings available yet.
                      </div>
                    ) : (
                      meetings.map((m) => {
                        const checked = wizardMeetingIds.includes(m.id);
                        return (
                          <label
                            key={m.id}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[12.5px] transition-colors ${
                              checked
                                ? "bg-[#19142B] text-white"
                                : "text-[#C8C8D0] hover:bg-white/[0.04]"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setWizardMeetingIds((prev) =>
                                    prev.includes(m.id)
                                      ? prev.filter((id) => id !== m.id)
                                      : [...prev, m.id].slice(0, 5),
                                  )
                                }
                                className="accent-[#7045EA]"
                              />
                              <span className="truncate">{m.title}</span>
                            </span>
                            <span className="shrink-0 text-[10.5px] text-[#7A7A84]">
                              {m.platform}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-center">
                    <button
                      type="button"
                      disabled={wizardMeetingIds.length < 2 || previewSkill.isPending}
                      onClick={() => void handleWizardPreview()}
                      className="inline-flex items-center gap-2 rounded-[9px] border border-[#2E2E36] bg-[#1C1C22] px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:border-[#7045EA]/60 hover:bg-[#231D38] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {previewSkill.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5 text-[#9B7EF5]" />
                      )}
                      <span>
                        Preview Notes ({wizardMeetingIds.length}/2+ selected)
                      </span>
                    </button>
                  </div>

                  {/* Preview Output */}
                  {wizardPreview && (
                    <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-[12px] border border-[#26262A] bg-[#0F0F11] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-violet-300">
                          {wizardPreview.ai_generated
                            ? `AI-Generated Preview (${wizardPreview.model ?? wizardPreview.generator})`
                            : "Deterministic Local Extraction (Non-AI)"}
                        </span>
                        <span className="text-[#7A7A84]">
                          {wizardPreview.results.length} meetings analyzed
                        </span>
                      </div>
                      {wizardPreview.notice && (
                        <p className="text-[11px] text-amber-300/90">{wizardPreview.notice}</p>
                      )}
                      {wizardPreview.results.map((r) => (
                        <div
                          key={r.meeting_id}
                          className="rounded-[9px] border border-[#222226] bg-[#151518] p-3"
                        >
                          <div className="text-[12px] font-medium text-white">
                            {r.meeting_title}
                          </div>
                          <ul className="mt-1.5 space-y-1 text-[11.5px] text-[#C8C8D0]">
                            {(r.notes ?? []).map((n, i) => (
                              <li key={i}>• {n}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Step 2 — Configure Skill */
              <div className="flex flex-col p-6 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#222226] pb-3.5">
                  <div>
                    <h2 className="text-[16px] font-semibold text-white">Configure Skill</h2>
                    <p className="text-[12px] text-[#8E8E98]">
                      Finalize metadata, trigger behavior, and privacy before saving to SQLite.
                    </p>
                  </div>
                  <span className="text-[12px] text-[#7A7A84]">2 of 2</span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-medium text-[#D4D4DC]">
                      Skill Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Security Compliance Checker"
                      className="mt-1.5 w-full rounded-[10px] border border-[#2A2A30] bg-[#0E0E10] px-3 py-2 text-[13px] text-white focus:border-[#7045EA] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#D4D4DC]">
                      Category
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="mt-1.5 w-full rounded-[10px] border border-[#2A2A30] bg-[#0E0E10] px-3 py-2 text-[13px] text-white"
                    >
                      {CATEGORIES.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3.5">
                  <label className="block text-[12px] font-medium text-[#D4D4DC]">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="What insights does this skill extract?"
                    className="mt-1.5 w-full rounded-[10px] border border-[#2A2A30] bg-[#0E0E10] px-3 py-2 text-[13px] text-white focus:border-[#7045EA] focus:outline-none"
                  />
                </div>

                <div className="mt-3.5">
                  <label className="block text-[12px] font-medium text-[#D4D4DC]">
                    Instructions / Keywords
                  </label>
                  <textarea
                    rows={3}
                    value={wizardPrompt}
                    onChange={(e) => setWizardPrompt(e.target.value)}
                    className="mt-1.5 w-full rounded-[10px] border border-[#2A2A30] bg-[#0E0E10] px-3 py-2 text-[13px] text-white focus:border-[#7045EA] focus:outline-none"
                  />
                </div>

                <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11.5px] text-[#9A9AA4]">Trigger</label>
                    <select
                      value={formTrigger}
                      onChange={(e) => setFormTrigger(e.target.value as SkillLocalPref["trigger"])}
                      className="mt-1 w-full rounded-[9px] border border-[#2A2A30] bg-[#0E0E10] px-2.5 py-2 text-[12.5px] text-white"
                    >
                      <option value="after_every_meeting">After every meeting</option>
                      <option value="selected_meetings">On selected meetings</option>
                      <option value="manual">Manual execution only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] text-[#9A9AA4]">Privacy</label>
                    <select
                      value={formPrivacy}
                      onChange={(e) => setFormPrivacy(e.target.value as SkillLocalPref["privacy"])}
                      className="mt-1 w-full rounded-[9px] border border-[#2A2A30] bg-[#0E0E10] px-2.5 py-2 text-[12.5px] text-white"
                    >
                      <option value="only_me">Only me</option>
                      <option value="team_demo">Workspace team (Demo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] text-[#9A9AA4]">Output Destination</label>
                    <select
                      value={formOutput}
                      onChange={(e) => setFormOutput(e.target.value as SkillLocalPref["output"])}
                      className="mt-1 w-full rounded-[9px] border border-[#2A2A30] bg-[#0E0E10] px-2.5 py-2 text-[12.5px] text-white"
                    >
                      <option value="workspace_notes">Workspace Notes (Local)</option>
                      <option value="slack_demo">Slack Channel (Demo only)</option>
                      <option value="email_demo">Email Digest (Demo only)</option>
                    </select>
                  </div>
                </div>

                {wizardError && (
                  <div
                    role="alert"
                    className="mt-3 rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200"
                  >
                    {wizardError}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between border-t border-[#222226] pt-4">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="rounded-[9px] border border-[#2A2A30] px-3.5 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
                  >
                    Back
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWizardOpen(false)}
                      className="rounded-[9px] border border-[#2A2A30] px-3.5 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={createSkill.isPending}
                      onClick={() => void handleWizardCreate()}
                      className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8] disabled:opacity-50"
                    >
                      {createSkill.isPending ? "Creating..." : "Create Skill"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULL TWO-COLUMN SKILL DETAIL / SETUP MODAL (COMPARE3/Untitled.55png)*/}
      {/* =================================================================== */}
      {detailSkill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Skill setup for ${detailSkill.name}`}
          onClick={() => setDetailSkill(null)}
        >
          <div
            className="grid max-h-[86vh] w-full max-w-[880px] grid-cols-1 overflow-y-auto rounded-[16px] border border-[#26262A] bg-[#141416] shadow-2xl md:grid-cols-[340px_1fr]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left Configuration Panel */}
            <div className="flex flex-col justify-between border-b border-[#222226] bg-[#121215] p-5 md:border-b-0 md:border-r">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-[9px]"
                      style={{
                        backgroundColor: `${detailSkill.icon_color}25`,
                        color: detailSkill.icon_color,
                      }}
                    >
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[12px] text-[#8E8E98]">
                        AI Preview ·{" "}
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" />
                          {detailPref.privacy === "only_me" ? "Only me" : "Team (Demo)"}
                        </span>
                      </div>
                      <div className="text-[14px] font-semibold text-white">
                        {detailSkill.name}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={detailSkill.is_enabled}
                    aria-label="Enable or disable skill"
                    onClick={() => handleToggle(detailSkill)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      detailSkill.is_enabled ? "bg-[#7045EA]" : "bg-[#2C2C34]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                        detailSkill.is_enabled ? "left-[18px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>

                {detailEditMode ? (
                  <div className="mt-4 space-y-2.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-[8px] border border-[#2A2A30] bg-[#0D0D0F] px-2.5 py-1.5 text-[12.5px] text-white"
                    />
                    <textarea
                      rows={2}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full rounded-[8px] border border-[#2A2A30] bg-[#0D0D0F] px-2.5 py-1.5 text-[12px] text-white"
                    />
                    <textarea
                      rows={3}
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="w-full rounded-[8px] border border-[#2A2A30] bg-[#0D0D0F] px-2.5 py-1.5 text-[12px] text-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailEditMode(false)}
                        className="rounded-[8px] border border-[#2A2A30] px-3 py-1 text-[11.5px] text-[#C8C8D0]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveDetailEdit()}
                        className="rounded-[8px] bg-[#7045EA] px-3 py-1 text-[11.5px] font-medium text-white"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mt-5">
                      <div className="text-[11.5px] font-medium text-[#8E8E98]">About</div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[#D4D4DC]">
                        {detailSkill.description}
                      </p>
                    </div>

                    {/* Setup | Send Output To Tabs */}
                    <div className="mt-5 inline-flex rounded-[9px] border border-[#242428] bg-[#18181C] p-0.5 text-[12px]">
                      <button
                        type="button"
                        onClick={() => setDetailTab("setup")}
                        className={`rounded-[7px] px-3 py-1 font-medium transition-colors ${
                          detailTab === "setup"
                            ? "bg-[#2A2A32] text-white"
                            : "text-[#8E8E98] hover:text-white"
                        }`}
                      >
                        Setup
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailTab("output")}
                        className={`rounded-[7px] px-3 py-1 font-medium transition-colors ${
                          detailTab === "output"
                            ? "bg-[#2A2A32] text-white"
                            : "text-[#8E8E98] hover:text-white"
                        }`}
                      >
                        Send Output To
                      </button>
                    </div>

                    {detailTab === "setup" ? (
                      <div className="mt-4 space-y-3">
                        <div>
                          <label className="flex items-center gap-1.5 text-[11.5px] text-[#8E8E98]">
                            <Zap className="h-3.5 w-3.5" />
                            <span>Trigger</span>
                          </label>
                          <select
                            aria-label="Skill trigger"
                            value={detailPref.trigger}
                            onChange={(e) =>
                              persistSkillPref(detailSkill.id, {
                                trigger: e.target.value as SkillLocalPref["trigger"],
                              })
                            }
                            className="mt-1.5 w-full rounded-[9px] border border-[#26262C] bg-[#0E0E10] px-3 py-2 text-[12.5px] text-white"
                          >
                            <option value="after_every_meeting">After every meeting</option>
                            <option value="selected_meetings">Run against selected meetings</option>
                            <option value="manual">Manual execution only</option>
                          </select>
                        </div>

                        {scheduleCalloutOpen && (
                          <div className="rounded-[12px] bg-[#6D44E5] p-3.5 text-white shadow-lg">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Schedule Apps</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setScheduleCalloutOpen(false)}
                                aria-label="Dismiss Schedule Apps tip"
                                className="text-white/80 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/90">
                              Run this skill after every meeting or manually against persisted transcripts. Automated cron/Slack scheduling is a local demo preference.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3 text-[12px]">
                        <div>
                          <label className="text-[11.5px] text-[#8E8E98]">Output Destination</label>
                          <select
                            aria-label="Output destination"
                            value={detailPref.output}
                            onChange={(e) =>
                              persistSkillPref(detailSkill.id, {
                                output: e.target.value as SkillLocalPref["output"],
                              })
                            }
                            className="mt-1.5 w-full rounded-[9px] border border-[#26262C] bg-[#0E0E10] px-3 py-2 text-[12.5px] text-white"
                          >
                            <option value="workspace_notes">Workspace Notes (Local SQLite)</option>
                            <option value="slack_demo">Slack Channel (Demo — no live webhook)</option>
                            <option value="email_demo">Email Digest (Demo — no external send)</option>
                          </select>
                        </div>
                        <p className="text-[11px] text-[#7A7A84]">
                          External Slack/Gmail delivery requires real OAuth credentials and is clearly marked as demo-only.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#222226] pt-4">
                <button
                  type="button"
                  onClick={() => setDetailEditMode((v) => !v)}
                  className="rounded-[9px] px-3 py-1.5 text-[12.5px] text-[#C8C8D0] hover:bg-white/[0.06] hover:text-white"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDetailSkill(null)}
                  className="rounded-[9px] bg-[#7045EA] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
                >
                  Done
                </button>
              </div>
            </div>

            {/* Right Meeting Preview Panel */}
            <div className="flex flex-col p-6">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setDetailSkill(null)}
                  aria-label="Close skill detail"
                  className="rounded-lg p-1 text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mx-auto mt-4 flex w-full max-w-sm flex-col items-center text-center">
                <Sparkles className="h-5 w-5 text-[#8E8E98]" />
                <h3 className="mt-2 text-[15px] font-medium text-white">
                  Select a meeting to preview notes
                </h3>
                <p className="mt-1 text-[12px] text-[#8E8E98]">
                  Refine your instructions based on actual persisted transcript output.
                </p>

                <select
                  aria-label="Select meeting to preview notes"
                  value={detailPreviewMeetingId || meetings[0]?.id || ""}
                  onChange={(e) => setDetailPreviewMeetingId(e.target.value)}
                  className="mt-4 w-full rounded-[9px] border border-[#2A2A30] bg-[#0F0F11] px-3 py-2 text-[12.5px] text-white"
                >
                  {meetings.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={meetings.length === 0 || previewSkill.isPending}
                  onClick={() => void handleDetailPreview()}
                  className="mt-3.5 inline-flex items-center gap-2 rounded-[9px] border border-[#2E2E36] bg-[#1C1C22] px-4 py-2 text-[12.5px] font-medium text-white hover:border-[#7045EA]/60 hover:bg-[#231D38] disabled:opacity-50"
                >
                  {previewSkill.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-[#9B7EF5]" />
                  )}
                  <span>Preview Notes</span>
                </button>
              </div>

              {detailPreviewResult && (
                <div className="mt-5 flex-1 space-y-2.5 overflow-y-auto rounded-[12px] border border-[#26262A] bg-[#0F0F11] p-4">
                  <div className="text-[11px] font-semibold text-violet-300">
                    {detailPreviewResult.ai_generated
                      ? `AI Preview (${detailPreviewResult.model ?? detailPreviewResult.generator})`
                      : "Deterministic Local Extraction"}
                  </div>
                  {detailPreviewResult.results.map((r) => (
                    <ul key={r.meeting_id} className="space-y-1.5 text-[12.5px] text-[#D4D4DC]">
                      {(r.notes ?? []).map((n, i) => (
                        <li key={i}>• {n}</li>
                      ))}
                    </ul>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Status Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] border border-[#2E2E36] bg-[#1A1A1E] px-4 py-2 text-[12.5px] text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
