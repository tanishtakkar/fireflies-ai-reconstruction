"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUp,
  Bookmark,
  ExternalLink,
  Loader2,
  Mail,
  PenLine,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { GmailIcon } from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useEmailAssistantChat } from "@/hooks/useCompare3Api";
import {
  useBackendSettings,
  useMeetingsList,
  useUpdateBackendSettings,
} from "@/hooks/useMeetingsApi";

interface EmailRule {
  id: string;
  name: string;
  keyword: string;
  label: string;
  enabled: boolean;
}

const DEFAULT_RULES: EmailRule[] = [
  { id: "r-billing", name: "Billing & Invoices", keyword: "invoice", label: "Critical", enabled: true },
  { id: "r-contract", name: "Contracts & Legal", keyword: "contract", label: "Action Required", enabled: true },
];

const SYNTHETIC_DEMO_EMAILS = [
  {
    id: "syn-1",
    sender: "billing@vendor.demo",
    subject: "Q4 Invoice Review — Action Needed",
    snippet: "Please confirm the updated Q4 invoice line items before Friday.",
  },
  {
    id: "syn-2",
    sender: "janice@partner.demo",
    subject: "Updated Partnership Contract Draft",
    snippet: "Sharing the revised contract redlines for your team to review.",
  },
  {
    id: "syn-3",
    sender: "ops@internal.demo",
    subject: "Weekly Release Notes Summary",
    snippet: "Highlights from this week's sprint and upcoming deployment schedule.",
  },
];

const SUGGESTED_PROMPTS = [
  "Which emails need a reply today?",
  "Summarize my unread demo emails",
  "Draft a meeting follow-up email",
  "Identify follow-up actions",
] as const;

const RULES_KEY = "compare3_email_rules_json";
const AUTO_DRAFT_KEY = "compare3_email_auto_draft";
const AUTO_LABEL_KEY = "compare3_email_auto_label";
const TONE_KEY = "compare3_email_tone";

function parseRules(raw: unknown): EmailRule[] {
  if (typeof raw !== "string" || !raw.trim()) return DEFAULT_RULES;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_RULES;
  } catch {
    return DEFAULT_RULES;
  }
}

export default function EmailAssistantPage() {
  const { state, toggleIntegration } = useWorkspace();
  const backendSettings = useBackendSettings();
  const updateSettings = useUpdateBackendSettings();
  const meetingsQuery = useMeetingsList({ page: 1, page_size: 20 });
  const emailChat = useEmailAssistantChat();

  const [bannerOpen, setBannerOpen] = useState(true);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);

  // Rules form state
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState("");
  const [ruleKeyword, setRuleKeyword] = useState("");
  const [ruleLabel, setRuleLabel] = useState("Priority");

  // Composer state
  const [selectedMeetingId, setSelectedMeetingId] = useState("");
  const [promptInput, setPromptInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string; meta?: string }>>([]);
  const [chatError, setChatError] = useState<string | null>(null);

  const prefs = backendSettings.data?.meeting_prefs ?? {};
  const autoDraft = typeof prefs[AUTO_DRAFT_KEY] === "boolean" ? Boolean(prefs[AUTO_DRAFT_KEY]) : false;
  const autoLabel = typeof prefs[AUTO_LABEL_KEY] === "boolean" ? Boolean(prefs[AUTO_LABEL_KEY]) : true;
  const tone = typeof prefs[TONE_KEY] === "string" ? String(prefs[TONE_KEY]) : "Professional & concise";
  const rules = parseRules(prefs[RULES_KEY]);

  const gmailDemoConnected = state.connectedIntegrations.includes("gmail");
  const meetings = meetingsQuery.data?.items ?? [];

  const patchPrefs = (patch: Record<string, string | boolean | number | null>) => {
    const current = backendSettings.data;
    if (!current) return;
    updateSettings.mutate({
      expected_version: current.version,
      meeting_prefs: {
        ...current.meeting_prefs,
        ...patch,
      },
    });
  };

  const classifyEmail = (subject: string, snippet: string): string => {
    if (!autoLabel) return "Unlabeled";
    const hay = `${subject} ${snippet}`.toLowerCase();
    for (const r of rules) {
      if (r.enabled && r.keyword.trim() && hay.includes(r.keyword.trim().toLowerCase())) {
        return r.label;
      }
    }
    return "General";
  };

  const classifiedDemoEmails = SYNTHETIC_DEMO_EMAILS.map((e) => ({
    ...e,
    label: classifyEmail(e.subject, e.snippet),
  }));

  const handleSaveRule = (e: FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || !ruleKeyword.trim()) return;
    let nextRules: EmailRule[];
    if (editingRuleId) {
      nextRules = rules.map((r) =>
        r.id === editingRuleId
          ? { ...r, name: ruleName.trim(), keyword: ruleKeyword.trim(), label: ruleLabel.trim() || "General" }
          : r,
      );
    } else {
      nextRules = [
        ...rules,
        {
          id: `rule-${Date.now()}`,
          name: ruleName.trim(),
          keyword: ruleKeyword.trim(),
          label: ruleLabel.trim() || "General",
          enabled: true,
        },
      ];
    }
    patchPrefs({ [RULES_KEY]: JSON.stringify(nextRules) });
    setEditingRuleId(null);
    setRuleName("");
    setRuleKeyword("");
    setRuleLabel("Priority");
  };

  const handleSendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || emailChat.isPending) return;
    setChatError(null);
    setPromptInput("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    try {
      const res = await emailChat.mutateAsync({
        prompt: trimmed,
        tone,
        meeting_id: selectedMeetingId || null,
        synthetic_emails: classifiedDemoEmails.map((e) => ({
          sender: e.sender,
          subject: e.subject,
          snippet: e.snippet,
          label: e.label,
        })),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply,
          meta: `${res.model}${res.source_meeting_title ? ` · Meeting: ${res.source_meeting_title}` : ""} · Draft only (not sent)`,
        },
      ]);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Email Assistant AI provider is currently unavailable.",
      );
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0B0B0B]">
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-[680px] flex-col gap-5">
          {/* Top Centered Pill — Reference COMPARE3/Untitled.png */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#242428] bg-[#141416] px-3.5 py-1.5 text-[13px] font-medium text-[#F2F2F2]">
              <GmailIcon className="h-4 w-4" />
              <span>Email Assistant</span>
            </div>
          </div>

          {/* Green Feature Announcement Strip */}
          {bannerOpen && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-emerald-500/20 bg-emerald-500/[0.08] px-4 py-2.5 text-[12.5px]">
              <div className="flex items-center gap-2.5">
                <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  NEW
                </span>
                <span className="text-[#E5F2EC]">
                  Introducing rules, custom labels, and suspicious email flagging
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRulesOpen(true)}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-300 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Try now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBannerOpen(false)}
                  aria-label="Dismiss email announcement"
                  className="text-emerald-300/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Gmail Connection Status Row (Honest Demo State) */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <div className="text-[14px] font-medium text-[#F2F2F2]">
                {gmailDemoConnected ? "Gmail Demo Active" : "Gmail is not connected"}
              </div>
              <p className="mt-0.5 text-[12px] text-[#8E8E98]">
                Local demo mode — live Gmail OAuth is unavailable; rules &amp; drafts run against synthetic demo messages and persisted meetings only.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#26262C] bg-[#141416] px-3 py-1.5 text-[12px] font-medium text-[#E5E5EC] hover:border-[#363640] hover:text-white"
              >
                <GmailIcon className="h-3.5 w-3.5" />
                <span>Open Inbox</span>
                <ExternalLink className="h-3 w-3 text-[#7A7A84]" />
              </button>
              <button
                type="button"
                onClick={() => toggleIntegration("gmail")}
                className="rounded-[8px] border border-[#26262C] px-2.5 py-1.5 text-[11.5px] text-[#9A9AA4] hover:text-white"
              >
                {gmailDemoConnected ? "Disconnect Demo" : "Enable Demo"}
              </button>
            </div>
          </div>

          {/* Automation Section — Reference COMPARE3/Untitled.png */}
          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="text-[13px] font-medium text-[#A8A8B2]">Automation</h2>
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="inline-flex items-center gap-1 text-[12px] text-[#9B7EF5] hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Customize</span>
              </button>
            </div>

            <div className="divide-y divide-[#202024] rounded-[14px] border border-[#222226] bg-[#141416]">
              {/* Auto Draft */}
              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <PenLine className="mt-0.5 h-4 w-4 shrink-0 text-[#8E8E98]" />
                  <div>
                    <div className="text-[13px] font-medium text-[#F2F2F2]">Auto Draft</div>
                    <p className="mt-0.5 text-[12px] text-[#8E8E98]">
                      Draft replies for important demo emails — you review before sending (no external send).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoDraft}
                  aria-label="Toggle Auto Draft"
                  onClick={() => patchPrefs({ [AUTO_DRAFT_KEY]: !autoDraft })}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    autoDraft ? "bg-[#7045EA]" : "bg-[#2C2C34]"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                      autoDraft ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>

              {/* Auto Label */}
              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-[#8E8E98]" />
                  <div>
                    <div className="text-[13px] font-medium text-[#F2F2F2]">Auto Label</div>
                    <p className="mt-0.5 text-[12px] text-[#8E8E98]">
                      Applies your local classification rules to synthetic demo inbox messages.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoLabel}
                  aria-label="Toggle Auto Label"
                  onClick={() => patchPrefs({ [AUTO_LABEL_KEY]: !autoLabel })}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    autoLabel ? "bg-[#7045EA]" : "bg-[#2C2C34]"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                      autoLabel ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>

              {/* Rules NEW */}
              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#8E8E98]" />
                  <div>
                    <div className="flex items-center gap-2 text-[13px] font-medium text-[#F2F2F2]">
                      <span>Rules</span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-300">
                        NEW
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#8E8E98]">
                      {rules.filter((r) => r.enabled).length} active local demo rule
                      {rules.filter((r) => r.enabled).length === 1 ? "" : "s"} configured.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRulesOpen(true)}
                  className="rounded-[8px] border border-[#2C2C34] bg-[#1B1B1F] px-3 py-1.5 text-[12px] font-medium text-[#E5E5EC] hover:border-[#3A3A44] hover:text-white"
                >
                  Manage
                </button>
              </div>
            </div>
          </div>

          {/* Personalization & Meeting Follow-Up Context — Reference COMPARE3/Untitled.png */}
          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="text-[13px] font-medium text-[#A8A8B2]">Personalization</h2>
              <button
                type="button"
                onClick={() => setPersonalizeOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-[12px] text-[#9B7EF5] hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Customize</span>
              </button>
            </div>

            {personalizeOpen && (
              <div className="mb-3 rounded-[12px] border border-[#24242A] bg-[#141416] p-4 space-y-3 text-[12px]">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11.5px] text-[#8E8E98]">Assistant Tone</label>
                    <select
                      aria-label="Email assistant tone"
                      value={tone}
                      onChange={(e) => patchPrefs({ [TONE_KEY]: e.target.value })}
                      className="mt-1 w-full rounded-[8px] border border-[#2A2A32] bg-[#0E0E10] px-2.5 py-1.5 text-white"
                    >
                      <option value="Professional & concise">Professional &amp; concise</option>
                      <option value="Warm & friendly">Warm &amp; friendly</option>
                      <option value="Executive brief">Executive brief</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] text-[#8E8E98]">
                      Meeting Follow-Up Context (Persisted SQLite)
                    </label>
                    <select
                      aria-label="Select persisted meeting for follow-up"
                      value={selectedMeetingId}
                      onChange={(e) => setSelectedMeetingId(e.target.value)}
                      className="mt-1 w-full rounded-[8px] border border-[#2A2A32] bg-[#0E0E10] px-2.5 py-1.5 text-white"
                    >
                      <option value="">None (demo inbox only)</option>
                      {meetings.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Suggested Prompt Chips */}
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void handleSendPrompt(p)}
                  className="rounded-full border border-[#26262C] bg-[#141416] px-3.5 py-1.5 text-[12px] text-[#C8C8D0] transition-colors hover:border-[#7045EA]/60 hover:bg-[#19142B] hover:text-white"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Conversation Output */}
          {messages.length > 0 && (
            <div className="space-y-3 pt-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-[12px] p-3.5 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto max-w-[85%] bg-[#232328] text-white"
                      : "border border-[#24242A] bg-[#141416] text-[#E5E5EC]"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.content}</div>
                  {m.meta && (
                    <div className="mt-2 border-t border-[#222226] pt-1.5 text-[10.5px] text-[#7A7A84]">
                      {m.meta}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {emailChat.isPending && (
            <div className="flex items-center gap-2 text-[12.5px] text-[#8E8E98]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9B7EF5]" />
              <span>Drafting with AI...</span>
            </div>
          )}

          {chatError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[10px] border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-[12px] text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Composer — Reference COMPARE3/Untitled.png */}
      <div className="border-t border-[#1D1D20] bg-[#0B0B0B] px-4 py-3.5 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendPrompt(promptInput);
          }}
          className="mx-auto flex max-w-[680px] items-center gap-2 rounded-[13px] border border-[#26262A] bg-[#141416] px-3.5 py-2.5 focus-within:border-[#7045EA]/60"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Ask about your inbox or your email assistant"
            aria-label="Ask about your inbox or your email assistant"
            className="flex-1 bg-transparent text-[13.5px] text-[#F2F2F2] placeholder-[#70707A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!promptInput.trim() || emailChat.isPending}
            aria-label="Send to Email Assistant"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7045EA] text-white hover:bg-[#5F35D8] disabled:bg-[#2B2446] disabled:text-[#8E82B8]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Synthetic Demo Inbox Modal */}
      <Modal
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        title="Demo Inbox Preview (Synthetic Data)"
        description="Clearly labeled synthetic messages — NOT retrieved from a real Gmail account."
      >
        <div className="space-y-2.5">
          {classifiedDemoEmails.map((em) => (
            <div
              key={em.id}
              className="rounded-[10px] border border-[#24242A] bg-[#141416] p-3 text-[12.5px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-medium text-white">
                  <Mail className="h-3.5 w-3.5 text-[#8E8E98]" />
                  {em.subject}
                </span>
                <span className="rounded-full border border-[#7045EA]/40 bg-[#1D1734] px-2 py-0.5 text-[10.5px] font-medium text-violet-200">
                  {em.label}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#7A7A84]">{em.sender}</div>
              <p className="mt-1 text-[12px] text-[#A8A8B2]">{em.snippet}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Email Rules Manager Modal */}
      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="Email Classification Rules (Local Demo)"
        description="Rules persist to SQLite workspace_settings and classify the synthetic demo inbox only."
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            {rules.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-[10px] border border-[#24242A] bg-[#141416] px-3 py-2.5 text-[12px]"
              >
                <div className="min-w-0">
                  <div className="font-medium text-white">{r.name}</div>
                  <div className="text-[11px] text-[#8E8E98]">
                    If contains &ldquo;{r.keyword}&rdquo; → Label:{" "}
                    <span className="text-violet-300">{r.label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = rules.map((x) =>
                        x.id === r.id ? { ...x, enabled: !x.enabled } : x,
                      );
                      patchPrefs({ [RULES_KEY]: JSON.stringify(next) });
                    }}
                    className={`rounded px-2 py-0.5 text-[10.5px] font-medium ${
                      r.enabled
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/5 text-[#8E8E98]"
                    }`}
                  >
                    {r.enabled ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRuleId(r.id);
                      setRuleName(r.name);
                      setRuleKeyword(r.keyword);
                      setRuleLabel(r.label);
                    }}
                    className="rounded px-2 py-0.5 text-[11px] text-[#C8C8D0] hover:bg-white/5"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete rule ${r.name}`}
                    onClick={() =>
                      patchPrefs({
                        [RULES_KEY]: JSON.stringify(rules.filter((x) => x.id !== r.id)),
                      })
                    }
                    className="rounded p-1 text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSaveRule} className="space-y-2.5 border-t border-[#222226] pt-3">
            <div className="text-[12px] font-medium text-[#D4D4DC]">
              {editingRuleId ? "Edit Rule" : "Add New Rule"}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                required
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="Rule name"
                className="rounded-[8px] border border-[#2A2A32] bg-[#0E0E10] px-2.5 py-1.5 text-[12px] text-white"
              />
              <input
                type="text"
                required
                value={ruleKeyword}
                onChange={(e) => setRuleKeyword(e.target.value)}
                placeholder="Keyword (e.g. urgent)"
                className="rounded-[8px] border border-[#2A2A32] bg-[#0E0E10] px-2.5 py-1.5 text-[12px] text-white"
              />
              <input
                type="text"
                required
                value={ruleLabel}
                onChange={(e) => setRuleLabel(e.target.value)}
                placeholder="Label"
                className="rounded-[8px] border border-[#2A2A32] bg-[#0E0E10] px-2.5 py-1.5 text-[12px] text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              {editingRuleId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRuleId(null);
                    setRuleName("");
                    setRuleKeyword("");
                  }}
                  className="rounded-[8px] border border-[#2A2A32] px-3 py-1.5 text-[12px] text-[#C8C8D0]"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                className="rounded-[8px] bg-[#7045EA] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
              >
                {editingRuleId ? "Update Rule" : "Create Rule"}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
