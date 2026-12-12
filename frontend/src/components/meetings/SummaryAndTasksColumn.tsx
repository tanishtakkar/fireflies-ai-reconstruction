"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Clock,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  useCreateTask,
  useDeleteTask,
  useGenerateSummary,
  useUpdateSummary,
  useUpdateTask,
} from "@/hooks/useMeetingsApi";
import { ApiClientError } from "@/lib/api-client";
import { formatMs } from "@/lib/formatters";
import type { ActionItemOut, SummaryOut, TaskPriority, TaskStatus } from "@/lib/types";

interface SummaryAndTasksColumnProps {
  meetingId: string;
  summary: SummaryOut | undefined;
  tasks: ActionItemOut[];
  hasSourceTimestamps: boolean;
  currentTimeMs: number;
  onSeekTo: (ms: number) => void;
  onRefreshSummary: () => void;
}

export function SummaryAndTasksColumn({
  meetingId,
  summary,
  tasks,
  hasSourceTimestamps,
  currentTimeMs,
  onSeekTo,
  onRefreshSummary,
}: SummaryAndTasksColumnProps) {
  const [tab, setTab] = useState<"summary" | "tasks">("summary");

  // Summary editing state
  const updateSummary = useUpdateSummary(meetingId);
  const generateSummary = useGenerateSummary(meetingId);
  const [editingSummary, setEditingSummary] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState("");
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Tasks state
  const createTask = useCreateTask(meetingId);
  const updateTask = useUpdateTask(meetingId);
  const deleteTask = useDeleteTask(meetingId);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>("medium");
  const [taskError, setTaskError] = useState<string | null>(null);

  const startEditSummary = () => {
    setOverviewDraft(summary?.overview ?? "");
    setSummaryError(null);
    setEditingSummary(true);
  };

  const saveSummary = async () => {
    if (!summary) return;
    setSummaryError(null);
    try {
      await updateSummary.mutateAsync({
        expected_version: summary.version,
        overview: overviewDraft,
      });
      setEditingSummary(false);
    } catch (err) {
      setSummaryError(err instanceof ApiClientError ? err.message : "Failed to save summary.");
    }
  };

  const handleAddTask = async (event: FormEvent) => {
    event.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTaskError(null);
    try {
      await createTask.mutateAsync({
        title: newTaskTitle.trim(),
        assignee_name: newTaskAssignee.trim() || undefined,
        status: "open",
        priority: newTaskPriority,
        source_timestamp_ms: hasSourceTimestamps ? currentTimeMs : undefined,
      });
      setNewTaskTitle("");
      setNewTaskAssignee("");
    } catch (err) {
      setTaskError(err instanceof ApiClientError ? err.message : "Failed to create action item.");
    }
  };

  const toggleTaskStatus = async (task: ActionItemOut) => {
    setTaskError(null);
    const nextStatus: TaskStatus = task.status === "completed" ? "open" : "completed";
    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        body: { expected_version: task.version, status: nextStatus },
      });
    } catch (err) {
      setTaskError(err instanceof ApiClientError ? err.message : "Failed to update task.");
    }
  };

  const openCount = tasks.filter((t) => t.status !== "completed").length;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#101010]">
      {/* Column 2 Sub-tabs */}
      <div className="flex shrink-0 items-center gap-4 border-b border-[#222222] px-4 pt-2.5 text-xs">
        <button
          type="button"
          onClick={() => setTab("summary")}
          className={`border-b-2 pb-2.5 font-semibold transition-colors ${
            tab === "summary"
              ? "border-[#7045EA] text-white"
              : "border-transparent text-[#A0A0A0] hover:text-white"
          }`}
        >
          AI Summary
        </button>
        <button
          type="button"
          onClick={() => setTab("tasks")}
          className={`border-b-2 pb-2.5 font-semibold transition-colors ${
            tab === "tasks"
              ? "border-[#7045EA] text-white"
              : "border-transparent text-[#A0A0A0] hover:text-white"
          }`}
        >
          Action Items ({openCount}/{tasks.length})
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 text-xs">
        {tab === "summary" ? (
          <div className="space-y-5">
            {/* Header + Regenerate */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-[10.5px] font-medium text-violet-300">
                <Sparkles className="h-3 w-3" />
                {summary?.model_label ?? "local-extractive-demo"} (Local Demo)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={startEditSummary}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#262626] bg-[#1A1A1A] px-2.5 py-1 text-[11px] text-[#D4D4D4] hover:text-white"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={generateSummary.isPending}
                  onClick={() => void generateSummary.mutateAsync()}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-500/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200 hover:bg-violet-500/25 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${generateSummary.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </button>
              </div>
            </div>

            {/* Keywords */}
            {(summary?.keywords ?? []).length > 0 && (
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
                  Keywords
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(summary?.keywords ?? []).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md bg-[#1D1D1D] px-2 py-0.5 text-[11px] text-[#D4D4D4]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Overview */}
            <div>
              <h2 className="text-xs font-semibold text-white">Overview</h2>
              {editingSummary ? (
                <div className="mt-2 space-y-2">
                  <textarea
                    rows={4}
                    value={overviewDraft}
                    onChange={(e) => setOverviewDraft(e.target.value)}
                    className="w-full rounded-xl border border-violet-500 bg-[#171820] p-3 text-xs leading-relaxed text-white focus:outline-none"
                  />
                  {summaryError && (
                    <div className="flex items-center justify-between rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-rose-200">
                      <span>{summaryError}</span>
                      <button
                        type="button"
                        onClick={() => {
                          onRefreshSummary();
                          setEditingSummary(false);
                        }}
                        className="underline"
                      >
                        Reload
                      </button>
                    </div>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingSummary(false)}
                      className="rounded-lg border border-[#2E2E2E] px-3 py-1.5 text-[#D4D4D4]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={updateSummary.isPending}
                      onClick={() => void saveSummary()}
                      className="rounded-lg bg-[#7045EA] px-3 py-1.5 font-semibold text-white hover:bg-[#6237DC]"
                    >
                      {updateSummary.isPending ? "Saving..." : "Save Summary"}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-2 rounded-xl border border-[#222222] bg-[#161616] p-3.5 leading-relaxed text-[#D4D4D4]">
                  {summary?.overview || "No overview yet. Click Regenerate to build a local draft summary."}
                </p>
              )}
            </div>

            {/* Structured Sections & Clickable Chapters */}
            {(summary?.sections ?? []).map((sec) => {
              const isChapter = sec.section_type === "chapter";
              return (
                <div
                  key={sec.id}
                  className="rounded-xl border border-[#222222] bg-[#161616] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">{sec.title}</h3>
                    {sec.start_ms !== null && sec.start_ms !== undefined && hasSourceTimestamps && (
                      <button
                        type="button"
                        onClick={() => onSeekTo(sec.start_ms ?? 0)}
                        className="inline-flex items-center gap-1 rounded bg-violet-500/15 px-2 py-0.5 font-mono text-[10.5px] text-violet-300 hover:bg-violet-500/25"
                      >
                        <Clock className="h-2.5 w-2.5" />
                        {formatMs(sec.start_ms)}
                      </button>
                    )}
                  </div>
                  <div className="mt-2 whitespace-pre-line leading-relaxed text-[#B5B5B5]">
                    {sec.content}
                  </div>
                  {isChapter && sec.start_ms !== null && sec.start_ms !== undefined && hasSourceTimestamps && (
                    <button
                      type="button"
                      onClick={() => onSeekTo(sec.start_ms ?? 0)}
                      className="mt-2 text-[11px] font-medium text-violet-400 hover:text-violet-300"
                    >
                      Jump to chapter →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Action Items Panel */
          <div className="space-y-4">
            <form
              onSubmit={handleAddTask}
              className="space-y-2.5 rounded-xl border border-[#252525] bg-[#161616] p-3.5"
            >
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add an action item..."
                className="w-full rounded-lg border border-[#2B2B2B] bg-[#101116] px-3 py-2 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  placeholder="Assignee (optional)"
                  className="min-w-[120px] flex-1 rounded-lg border border-[#2B2B2B] bg-[#101116] px-2.5 py-1.5 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
                />
                <select
                  aria-label="Task priority"
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                  className="rounded-lg border border-[#2B2B2B] bg-[#101116] px-2 py-1.5 text-xs text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim() || createTask.isPending}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#7045EA] px-3 py-1.5 font-semibold text-white hover:bg-[#6237DC] disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </form>

            {taskError && (
              <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-rose-200">
                {taskError}
              </div>
            )}

            {tasks.length === 0 ? (
              <p className="py-6 text-center text-[#707070]">No action items for this meeting yet.</p>
            ) : (
              <ul className="space-y-2">
                {tasks.map((task) => {
                  const done = task.status === "completed";
                  return (
                    <li
                      key={task.id}
                      className="flex items-start gap-2.5 rounded-xl border border-[#252525] bg-[#161616] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => void toggleTaskStatus(task)}
                        aria-label={done ? "Reopen task" : "Complete task"}
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          done
                            ? "border-emerald-500 bg-emerald-500 text-black"
                            : "border-[#3B3E4F] hover:border-violet-400"
                        }`}
                      >
                        {done && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className={done ? "text-[#707070] line-through" : "text-[#F3F4F6]"}>
                          {task.title}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] text-[#A0A0A0]">
                          {task.assignee_name && <span>{task.assignee_name}</span>}
                          <span
                            className={`rounded px-1.5 py-0.2 capitalize ${
                              task.priority === "high"
                                ? "bg-rose-500/15 text-rose-300"
                                : task.priority === "medium"
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-white/10 text-[#A0A0A0]"
                            }`}
                          >
                            {task.priority}
                          </span>
                          {task.source_timestamp_ms !== null &&
                            task.source_timestamp_ms !== undefined &&
                            hasSourceTimestamps && (
                              <button
                                type="button"
                                onClick={() => onSeekTo(task.source_timestamp_ms ?? 0)}
                                className="font-mono text-violet-400 hover:text-violet-300"
                              >
                                @{formatMs(task.source_timestamp_ms)}
                              </button>
                            )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void deleteTask.mutateAsync(task.id)}
                        aria-label={`Delete task ${task.title}`}
                        className="rounded p-1 text-[#707070] hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
