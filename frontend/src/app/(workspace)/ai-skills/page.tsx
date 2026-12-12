"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { SlackIcon } from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";
import {
  type AISkillOut,
  type AISkillRunResult,
  useAISkills,
  useCreateAISkill,
  useDeleteAISkill,
  useRunAISkill,
  useUpdateAISkill,
} from "@/hooks/useDashboardApi";
import { useMeetingsList } from "@/hooks/useMeetingsApi";

const CATEGORIES = ["All", "Engineering", "Sales", "Product", "Healthcare", "Education"];

export default function AISkillsPage() {
  const [tab, setTab] = useState<"discover" | "active" | "feed">("discover");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [bannerOpen, setBannerOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create/Edit form state
  const [editingSkill, setEditingSkill] = useState<AISkillOut | null>(null);
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Engineering");
  const [formDesc, setFormDesc] = useState("");
  const [formPrompt, setFormPrompt] = useState("");

  // Try Skill state
  const [runMeetingId, setRunMeetingId] = useState("");
  const [runResult, setRunResult] = useState<AISkillRunResult | null>(null);

  const skillsQuery = useAISkills({
    category: tab === "discover" ? category : undefined,
    enabledOnly: tab === "active",
    q: search,
  });
  const meetingsQuery = useMeetingsList({ page: 1, page_size: 10 });
  const createSkill = useCreateAISkill();
  const updateSkill = useUpdateAISkill();
  const deleteSkill = useDeleteAISkill();
  const runSkill = useRunAISkill();

  const items = skillsQuery.data?.items ?? [];
  const enabledCount = skillsQuery.data?.enabled_count ?? 0;
  const activeSkill = items.find((s) => s.id === selectedId) ?? items[0] ?? null;
  const meetings = meetingsQuery.data?.items ?? [];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const openCreateModal = (skill?: AISkillOut) => {
    if (skill) {
      setEditingSkill(skill);
      setFormName(skill.name);
      setFormCategory(skill.category);
      setFormDesc(skill.description);
      setFormPrompt(skill.prompt_template);
    } else {
      setEditingSkill(null);
      setFormName("");
      setFormCategory("Engineering");
      setFormDesc("");
      setFormPrompt("");
    }
    setCreateOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    if (editingSkill) {
      await updateSkill.mutateAsync({
        id: editingSkill.id,
        payload: {
          name: formName.trim(),
          category: formCategory,
          description: formDesc.trim(),
          prompt_template: formPrompt.trim(),
        },
      });
      showToast(`Updated "${formName.trim()}"`);
    } else {
      const created = await createSkill.mutateAsync({
        name: formName.trim(),
        category: formCategory,
        description: formDesc.trim(),
        prompt_template: formPrompt.trim(),
        icon_color: "#7045EA",
        is_enabled: true,
      });
      setSelectedId(created.id);
      showToast(`Created and enabled "${created.name}"`);
    }
    setCreateOpen(false);
  };

  const handleToggle = async (skill: AISkillOut) => {
    const next = !skill.is_enabled;
    await updateSkill.mutateAsync({ id: skill.id, payload: { is_enabled: next } });
    showToast(`${skill.name} skill is now ${next ? "enabled" : "disabled"}.`);
  };

  const handleRunSkill = async () => {
    if (!activeSkill) return;
    const targetMeetingId = runMeetingId || meetings[0]?.id;
    if (!targetMeetingId) return;
    const res = await runSkill.mutateAsync({
      id: activeSkill.id,
      meetingId: targetMeetingId,
    });
    setRunResult(res);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#111111]">
      {/* Top Info Banner (screenshot-134017) */}
      {bannerOpen && (
        <div className="flex items-center justify-between border-b border-[#252525] bg-[#181723] px-4 py-2 text-xs text-[#D4D4D4]">
          <div className="mx-auto flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-pink-400" />
            <span>
              Meet AI Skills — Automate meeting insights, follow-ups, and reports using persisted
              transcripts.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Dismiss AI Skills banner"
            className="text-[#707070] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Tabs + Create Skill CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222222] px-5 py-3">
        <div className="flex items-center gap-5 text-xs font-medium">
          {(
            [
              { id: "discover", label: "Discover" },
              { id: "active", label: `Active Skills (${enabledCount})` },
              { id: "feed", label: "Feed" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-2 pt-1 transition-colors ${
                tab === t.id
                  ? "border-violet-500 text-white"
                  : "border-transparent text-[#A0A0A0] hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6237DC]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Skill
        </button>
      </div>

      {/* Main Master-Detail Content */}
      {tab === "feed" ? (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-4">
            <h2 className="text-sm font-semibold text-white">Recent AI Skill Runs</h2>
            {runResult ? (
              <div className="rounded-2xl border border-violet-500/30 bg-[#161616] p-5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    {runResult.skill_name} · {runResult.meeting_title}
                  </span>
                  <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] text-violet-300">
                    {runResult.generator}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-[#D4D4D4]">
                  {runResult.highlights.map((h, i) => (
                    <li key={i} className="rounded-lg bg-white/[0.03] px-3 py-2">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#252525] bg-[#161616] p-8 text-center text-xs text-[#A0A0A0]">
                Select any skill in Discover and click &ldquo;Try Skill&rdquo; to run it against a
                persisted meeting transcript.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[340px_1fr]">
          {/* Left Column: Category + Search + Skill List (screenshot-134017) */}
          <div className="flex flex-col overflow-hidden border-b border-[#222222] p-4 lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter AI skills by category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex-1 rounded-lg border border-[#2B2B2B] bg-[#161616] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#707070]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full rounded-lg border border-[#2B2B2B] bg-[#161616] py-2 pl-8 pr-2.5 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {items.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#707070]">
                  No AI Skills match this filter.
                </div>
              ) : (
                items.map((skill) => {
                  const isSelected = activeSkill?.id === skill.id;
                  return (
                    <div
                      key={skill.id}
                      onClick={() => {
                        setSelectedId(skill.id);
                        setRunResult(null);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                        isSelected
                          ? "border-violet-500/60 bg-[#1B1C28]"
                          : "border-[#252525] bg-[#161616] hover:border-[#333333]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                          style={{ backgroundColor: `${skill.icon_color}33`, color: skill.icon_color }}
                        >
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {skill.name}
                          </div>
                          <div className="truncate text-[11px] text-[#A0A0A0]">
                            {skill.author} · {skill.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-[#A0A0A0]">
                          <Zap className="h-3 w-3" />
                          {skill.usage_count >= 1000
                            ? `${(skill.usage_count / 1000).toFixed(1)}k`
                            : skill.usage_count}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={skill.is_enabled}
                          aria-label={`Toggle ${skill.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleToggle(skill);
                          }}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            skill.is_enabled ? "bg-[#7045EA]" : "bg-[#2C2F3E]"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                              skill.is_enabled ? "translate-x-[18px]" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Skill Detail + Try Skill Runner (screenshot-134017 / 134031) */}
          <div className="overflow-y-auto p-6">
            {activeSkill ? (
              <div className="mx-auto max-w-2xl space-y-5">
                <div className="rounded-2xl border border-[#242634] bg-gradient-to-br from-[#191A2B] to-[#161616] p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${activeSkill.icon_color}33`,
                        color: activeSkill.icon_color,
                      }}
                    >
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          void navigator.clipboard.writeText(
                            `${window.location.origin}/ai-skills?skill=${activeSkill.slug}`,
                          );
                        }
                        setCopiedId(activeSkill.id);
                        window.setTimeout(() => setCopiedId(null), 1600);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[#A0A0A0] hover:bg-white/5 hover:text-white"
                    >
                      {copiedId === activeSkill.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === activeSkill.id ? "Copied" : "Copy Link"}
                    </button>
                  </div>

                  <h1 className="mt-4 text-xl font-bold text-white">{activeSkill.name}</h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B5B5B5]">
                    {activeSkill.description}
                  </p>

                  <div className="mt-3 flex items-center gap-3 text-xs text-[#A0A0A0]">
                    <span>By {activeSkill.author}</span>
                    <span>·</span>
                    <span>{activeSkill.category}</span>
                    <span>·</span>
                    <span>{activeSkill.usage_count.toLocaleString()} runs</span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggle(activeSkill)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                          activeSkill.is_enabled
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "bg-[#7045EA] text-white hover:bg-[#6237DC]"
                        }`}
                      >
                        {activeSkill.is_enabled ? "Enabled ✓" : "Enable"}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleRunSkill()}
                        disabled={runSkill.isPending || meetings.length === 0}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25 disabled:opacity-40"
                      >
                        <Play className="h-3.5 w-3.5" />
                        {runSkill.isPending ? "Running..." : "Try Skill"}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCreateModal(activeSkill)}
                        className="rounded-lg border border-[#2E2E2E] px-3 py-1.5 text-xs text-[#D4D4D4] hover:bg-white/5"
                      >
                        Edit
                      </button>
                      {activeSkill.is_custom && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteSkill.mutateAsync(activeSkill.id);
                            setSelectedId(null);
                            showToast(`Deleted "${activeSkill.name}"`);
                          }}
                          aria-label={`Delete ${activeSkill.name}`}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Target Meeting Picker for Try Skill */}
                  {meetings.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#262626] pt-4 text-xs">
                      <span className="text-[#A0A0A0]">Run against meeting:</span>
                      <select
                        aria-label="Select meeting to test AI skill"
                        value={runMeetingId || meetings[0]?.id || ""}
                        onChange={(e) => setRunMeetingId(e.target.value)}
                        className="rounded-lg border border-[#2E2E2E] bg-[#141414] px-2.5 py-1.5 text-xs text-white"
                      >
                        {meetings.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Live Grounded Output */}
                {runResult && runResult.skill_id === activeSkill.id && (
                  <div className="rounded-2xl border border-violet-500/35 bg-[#161722] p-5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        Skill Output · {runResult.meeting_title}
                      </span>
                      <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] text-violet-200">
                        {runResult.generator}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-2 text-[#E5E7EB]">
                      {runResult.highlights.map((h, i) => (
                        <li key={i} className="rounded-lg bg-white/[0.04] px-3 py-2 leading-relaxed">
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Other Categories (screenshot-134031) */}
                <div>
                  <div className="text-xs font-semibold text-[#A0A0A0]">Other Categories</div>
                  <div className="mt-2.5 grid grid-cols-3 gap-3">
                    {["Healthcare", "Education", "Sales"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className="rounded-xl border border-[#252525] bg-[#161616] p-4 text-left text-xs font-medium text-white transition-colors hover:border-violet-500/50"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Slack CTA Banner (screenshot-134017) */}
                <div className="flex items-center justify-between rounded-xl border border-[#252525] bg-[#161616] px-4 py-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <SlackIcon className="h-4 w-4" />
                    <span className="text-[#D4D4D4]">
                      <strong className="text-white">Get insights on Slack</strong> — Receive
                      skills output in your Slack channel (Demo).
                    </span>
                  </div>
                  <Link
                    href="/slack-assistant"
                    className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-violet-200"
                  >
                    Connect <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#707070]">
                Select an AI Skill on the left to view details.
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#2E3142] bg-[#1A1A1A] px-4 py-2 text-xs text-white shadow-2xl">
          {toast}
        </div>
      )}

      {/* Create / Edit AI Skill Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editingSkill ? `Edit "${editingSkill.name}"` : "Create AI Skill"}
        description="Persisted to SQLite ai_skills table."
      >
        <form onSubmit={handleSaveSkill} className="space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Skill Name</label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Security Compliance Checker"
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Category</label>
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">Description</label>
            <textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="What insights does this skill extract?"
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#D4D4D4]">
              Extraction Instructions / Keywords
            </label>
            <textarea
              rows={3}
              value={formPrompt}
              onChange={(e) => setFormPrompt(e.target.value)}
              placeholder="Extract risks, security requirements, owners, and deadlines..."
              className="w-full rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-[#D4D4D4] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createSkill.isPending || updateSkill.isPending}
              className="rounded-lg bg-[#7045EA] px-4 py-2 font-semibold text-white hover:bg-[#6237DC]"
            >
              {editingSkill ? "Save Changes" : "Create Skill"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
