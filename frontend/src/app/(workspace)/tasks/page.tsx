"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, ListTodo, Plus, Search, Trash2 } from "lucide-react";
import {
  useAllTasks,
  useCreateTask,
  useDeleteTask,
  useMeetingsList,
  useUpdateTask,
} from "@/hooks/useMeetingsApi";
import { ApiClientError } from "@/lib/api-client";
import { formatMs } from "@/lib/formatters";
import type { ActionItemOut, TaskStatus } from "@/lib/types";

export default function GlobalTaskManagerPage() {
  const [taskScope, setTaskScope] = useState<"all" | "my">("all");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickMeetingId, setQuickMeetingId] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const meetingsQuery = useMeetingsList({ page: 1, page_size: 20 });
  const tasksQuery = useAllTasks({
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    q: searchQuery.trim() || undefined,
  });

  const targetMeeting = quickMeetingId || meetingsQuery.data?.items[0]?.id || "";
  const createTask = useCreateTask(targetMeeting);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !targetMeeting) return;
    setActionError(null);
    try {
      await createTask.mutateAsync({
        title: quickTitle.trim(),
        priority: "medium",
        status: "open",
      });
      setQuickTitle("");
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to create task.");
    }
  };

  const toggleStatus = async (task: ActionItemOut) => {
    setActionError(null);
    const nextStatus: TaskStatus = task.status === "completed" ? "open" : "completed";
    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        body: { expected_version: task.version, status: nextStatus },
      });
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to update task.");
    }
  };

  const rawTasks = tasksQuery.data ?? [];
  const tasks =
    taskScope === "my"
      ? rawTasks.filter((t) => t.status !== "completed")
      : rawTasks;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      {/* Centered Pill (screenshot-133415) */}
      <div className="mb-5 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#262833] bg-[#181920] px-3.5 py-1 text-xs font-medium text-white">
          <ListTodo className="h-3.5 w-3.5 text-violet-400" />
          Task Manager
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#262834] bg-[#15161C] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTaskScope("my")}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                taskScope === "my" ? "bg-[#262936] text-white" : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              Open Tasks
            </button>
            <button
              type="button"
              onClick={() => setTaskScope("all")}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                taskScope === "all" ? "bg-[#262936] text-white" : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              All Tasks ({rawTasks.length})
            </button>
          </div>
          <h1 className="sr-only">Task Manager</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-[#262834] bg-[#15161C] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#7F8496]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks or assignees..."
              className="w-44 bg-transparent text-xs text-white placeholder-[#6B7280] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter tasks by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#262834] bg-[#15161C] px-2.5 py-1.5 text-xs text-[#D1D5DB]"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            aria-label="Filter tasks by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-[#262834] bg-[#15161C] px-2.5 py-1.5 text-xs text-[#D1D5DB]"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {actionError && (
        <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      {/* Inline + New Task Composer (screenshot-133415) */}
      <form
        onSubmit={handleQuickCreate}
        className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#242632] bg-[#15161C] p-2.5 text-xs"
      >
        <Plus className="ml-1 h-4 w-4 text-violet-400" />
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add a new action item..."
          className="min-w-[180px] flex-1 bg-transparent px-1 py-1 text-white placeholder-[#6B7280] focus:outline-none"
        />
        <select
          aria-label="Target meeting for new task"
          value={quickMeetingId || meetingsQuery.data?.items[0]?.id || ""}
          onChange={(e) => setQuickMeetingId(e.target.value)}
          className="rounded-lg border border-[#2A2C38] bg-[#111216] px-2.5 py-1.5 text-xs text-[#D1D5DB]"
        >
          {(meetingsQuery.data?.items ?? []).map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!quickTitle.trim() || createTask.isPending}
          className="rounded-lg bg-[#7C4DFF] px-3.5 py-1.5 font-semibold text-white hover:bg-[#6B3BF5] disabled:opacity-40"
        >
          + New Task
        </button>
      </form>

      {tasksQuery.isLoading ? (
        <div className="mt-6 space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-[#15161C]" />
          ))}
        </div>
      ) : tasksQuery.isError ? (
        <div className="mt-6 rounded-xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-xs text-rose-200">
          Failed to load tasks: {tasksQuery.error.message}
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[#2A2C38] bg-[#14151B] p-10 text-center text-xs text-[#9CA3AF]">
          No action items match your filters.
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {tasks.map((task) => {
            const done = task.status === "completed";
            const meetingHref =
              task.source_timestamp_ms !== null && task.source_timestamp_ms !== undefined
                ? `/meetings/${task.meeting_id}?t=${task.source_timestamp_ms}`
                : `/meetings/${task.meeting_id}`;

            return (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#20222C] bg-[#15161C] px-4 py-3 text-xs transition-colors hover:border-[#2E3140]"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => void toggleStatus(task)}
                    aria-label={done ? "Reopen action item" : "Complete action item"}
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-black"
                        : "border-[#3B3E4F] hover:border-violet-400"
                    }`}
                  >
                    {done && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <div className={done ? "text-[#6B7280] line-through" : "font-medium text-white"}>
                      {task.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#9CA3AF]">
                      {task.assignee_name && <span>{task.assignee_name}</span>}
                      <span
                        className={`rounded px-1.5 py-0.2 text-[10px] capitalize ${
                          task.priority === "high"
                            ? "bg-rose-500/15 text-rose-300"
                            : task.priority === "medium"
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-white/10 text-[#9CA3AF]"
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="rounded bg-white/5 px-1.5 py-0.2 text-[10px] capitalize text-[#D1D5DB]">
                        {task.status.replace("_", " ")}
                      </span>
                      {task.due_date && <span>Due {task.due_date}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={meetingHref}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2A2C38] bg-[#1A1B23] px-2.5 py-1.5 text-[11px] font-medium text-violet-300 hover:border-violet-500/50 hover:text-white"
                  >
                    <span>
                      Open Meeting
                      {task.source_timestamp_ms !== null && task.source_timestamp_ms !== undefined
                        ? ` @${formatMs(task.source_timestamp_ms)}`
                        : ""}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => void deleteTask.mutateAsync(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="rounded-lg p-1.5 text-[#6B7280] hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
