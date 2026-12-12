"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { useMeetingPrep } from "@/hooks/useDashboardApi";

export default function MeetingPrepPage() {
  const prepQuery = useMeetingPrep();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customPoints, setCustomPoints] = useState<Record<string, string[]>>({});
  const [fredEnabled, setFredEnabled] = useState<Record<string, boolean>>({});
  const [draftPoint, setDraftPoint] = useState("");

  const items = prepQuery.data?.items ?? [];
  const activeItem = items.find((m) => m.meeting_id === selectedId) ?? items[0] ?? null;

  const handleAddPoint = () => {
    if (!activeItem || !draftPoint.trim()) return;
    setCustomPoints((prev) => ({
      ...prev,
      [activeItem.meeting_id]: [...(prev[activeItem.meeting_id] ?? []), draftPoint.trim()],
    }));
    setDraftPoint("");
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#111214]">
      <div className="flex flex-1 overflow-hidden">
        {/* Main Prep Canvas */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-4 pb-8 pt-6 sm:px-8">
            <div className="mx-auto max-w-3xl">
              <div className="flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#262833] bg-[#181920] px-3.5 py-1 text-xs font-medium text-white">
                  <CalendarCheck className="h-3.5 w-3.5 text-violet-400" />
                  Meeting Prep · Context
                </span>
              </div>

              {prepQuery.isLoading ? (
                <div className="mt-8 h-64 animate-pulse rounded-2xl border border-[#22242E] bg-[#16171E]" />
              ) : !activeItem ? (
                <div className="mt-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <CalendarCheck className="h-6 w-6" />
                  </div>
                  <h1 className="mt-4 text-lg font-semibold text-white">
                    No meetings to prepare for yet
                  </h1>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Review key takeaways from past meetings and get insights on participants.
                  </p>
                  <Link
                    href="/meetings/import"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#7C4DFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B3BF5]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Capture / Import Meeting
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-2.5 text-[11px] text-violet-200/90">
                    {prepQuery.data?.source_notice}
                  </div>

                  {/* Active Meeting Prep Card */}
                  <div className="rounded-2xl border border-[#22242E] bg-[#15161D] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h1 className="text-lg font-semibold text-white">{activeItem.title}</h1>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                          <span className="capitalize">{activeItem.platform.replace("_", " ")}</span>
                          <span>·</span>
                          <span>{Math.max(1, Math.round(activeItem.duration_seconds / 60))} min</span>
                          <span>·</span>
                          <span>{activeItem.participants.length} participants</span>
                        </div>
                      </div>
                      <Link
                        href={`/meetings/${activeItem.meeting_id}`}
                        className="rounded-lg border border-[#2B2D3A] bg-[#1C1E28] px-3 py-1.5 text-xs font-medium text-white hover:border-violet-500/50"
                      >
                        Open Full Meeting
                      </Link>
                    </div>

                    {activeItem.overview && (
                      <p className="mt-3 text-xs leading-relaxed text-[#D1D5DB]">
                        {activeItem.overview}
                      </p>
                    )}

                    {/* Participants */}
                    {activeItem.participants.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7F8496]">
                          <Users className="h-3.5 w-3.5" />
                          Participants
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {activeItem.participants.map((p) => (
                            <span
                              key={p}
                              className="rounded-full border border-[#2A2C38] bg-[#1B1D26] px-2.5 py-1 text-xs text-[#E5E7EB]"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Talking Points */}
                    <div className="mt-5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7F8496]">
                        <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                        Suggested Talking Points
                      </div>
                      <ul className="mt-2 space-y-2 text-xs text-[#E5E7EB]">
                        {activeItem.talking_points.map((pt, i) => (
                          <li key={i} className="rounded-lg bg-white/[0.03] px-3 py-2">
                            {pt}
                          </li>
                        ))}
                        {(customPoints[activeItem.meeting_id] ?? []).map((pt, i) => (
                          <li
                            key={`custom-${i}`}
                            className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-violet-100"
                          >
                            {pt} <span className="ml-1 text-[10px] text-violet-300">(Added)</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Open Action Items */}
                    {activeItem.open_action_items.length > 0 && (
                      <div className="mt-5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7F8496]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          Open Action Items to Follow Up
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs">
                          {activeItem.open_action_items.map((t) => (
                            <li
                              key={t.task_id}
                              className="flex items-center justify-between rounded-lg border border-[#22242E] bg-[#191B23] px-3 py-2"
                            >
                              <span className="text-white">{t.title}</span>
                              <span className="text-[11px] text-[#9CA3AF]">
                                {t.owner_name ?? "Unassigned"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Composer (screenshot-133310) */}
          <div className="border-t border-[#1D1F27] bg-[#111214] px-4 py-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddPoint();
              }}
              className="mx-auto flex max-w-3xl items-center gap-2 rounded-xl border border-[#262834] bg-[#181920] px-3.5 py-2"
            >
              <input
                type="text"
                value={draftPoint}
                onChange={(e) => setDraftPoint(e.target.value)}
                placeholder="Ask about this meeting or add a talking point..."
                className="flex-1 bg-transparent text-sm text-white placeholder-[#6B7280] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftPoint.trim() || !activeItem}
                aria-label="Add talking point"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C4DFF] text-white hover:bg-[#6B3BF5] disabled:opacity-40"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Panel: Meeting Selector & Fred Toggle (screenshot-133310) */}
        <aside className="hidden w-[290px] shrink-0 flex-col border-l border-[#1E2028] bg-[#121318] p-4 lg:flex">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              <Calendar className="h-3.5 w-3.5 text-violet-400" />
              Workspace Meetings
            </h2>
            <span className="text-[11px] text-[#6B7280]">{items.length}</span>
          </div>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            Select any persisted meeting to inspect its prep brief and toggle Fred auto-notes.
          </p>
          <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
            {items.map((item) => {
              const isSelected = activeItem?.meeting_id === item.meeting_id;
              const isFredOn = fredEnabled[item.meeting_id] ?? true;
              return (
                <div
                  key={item.meeting_id}
                  onClick={() => setSelectedId(item.meeting_id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                    isSelected
                      ? "border-violet-500/50 bg-[#1B1D28]"
                      : "border-[#22242E] bg-[#16171E] hover:border-[#323546]"
                  }`}
                >
                  <div className="line-clamp-1 text-xs font-medium text-white">{item.title}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#9CA3AF]">
                    <span>{item.participants.length} attendees</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFredEnabled((prev) => ({
                          ...prev,
                          [item.meeting_id]: !isFredOn,
                        }));
                      }}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isFredOn
                          ? "bg-violet-500/20 text-violet-300"
                          : "bg-white/5 text-[#6B7280]"
                      }`}
                    >
                      Fred: {isFredOn ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
