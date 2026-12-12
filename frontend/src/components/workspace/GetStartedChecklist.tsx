"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, HelpCircle, X } from "lucide-react";
import { GET_STARTED_CHECKLIST } from "@/lib/integrations-catalog";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Bottom-right "Get started · X/7" progress pill + compact 7-task checklist
 * + circular "?" help button matching download (8).png.
 */
export function GetStartedChecklist() {
  const pathname = usePathname();
  const { state, hydrated, updateState, setHelpModalOpen } = useWorkspace();
  const [open, setOpen] = useState(false);

  // Keep sticky bottom PlaybackBar and docked composers 100% unobstructed
  const hasDockedBottomBar =
    (pathname.startsWith("/meetings/") && pathname !== "/meetings/import") ||
    pathname === "/daily-brief" ||
    pathname === "/meeting-prep";
  if (hasDockedBottomBar) return null;

  const completedCount = hydrated ? state.checklistCompletedIds.length : 0;
  const totalCount = GET_STARTED_CHECKLIST.length;

  const toggleTask = (id: string) => {
    updateState((prev) => {
      const exists = prev.checklistCompletedIds.includes(id);
      return {
        ...prev,
        checklistCompletedIds: exists
          ? prev.checklistCompletedIds.filter((item) => item !== id)
          : [...prev.checklistCompletedIds, id],
      };
    });
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 hidden flex-col items-end gap-2.5 md:flex">
      {open && (
        <div
          role="dialog"
          aria-label="Workspace onboarding checklist"
          className="w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#262626] bg-[#141414] p-4 text-xs shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#252525] pb-2.5">
            <div>
              <div className="font-semibold text-white">Get started with Fireflies</div>
              <div className="text-[11px] text-[#A0A0A0]">
                {completedCount} of {totalCount} workspace tasks completed
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close checklist"
              className="rounded-lg p-1 text-[#A0A0A0] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#252525]">
            <div
              className="h-full rounded-full bg-[#7045EA] transition-all duration-300"
              style={{ width: `${Math.round((completedCount / totalCount) * 100)}%` }}
            />
          </div>

          <ul className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-0.5">
            {GET_STARTED_CHECKLIST.map((task) => {
              const done = state.checklistCompletedIds.includes(task.id);
              return (
                <li
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-xl border border-[#222222] bg-[#101116] p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={done ? `Mark "${task.label}" incomplete` : `Mark "${task.label}" complete`}
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      done
                        ? "border-violet-500 bg-[#7045EA] text-white"
                        : "border-[#3B3E4F] bg-transparent hover:border-violet-400"
                    }`}
                  >
                    {done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={task.href}
                      onClick={() => setOpen(false)}
                      className={`block font-medium transition-colors hover:text-violet-300 ${
                        done ? "text-[#707070] line-through" : "text-[#E5E7EB]"
                      }`}
                    >
                      {task.label}
                    </Link>
                    <p className="mt-0.5 text-[10.5px] text-[#707070]">{task.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-full border border-[#292B36] bg-[#161616] px-3.5 py-2 text-xs font-medium text-[#E5E7EB] shadow-lg transition-colors hover:border-[#3A3D4D] hover:bg-[#1C1E27]"
        >
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-violet-400/70">
            {completedCount === totalCount && (
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            )}
          </span>
          <span>
            Get started · {completedCount}/{totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setHelpModalOpen(true)}
          aria-label="Workspace help and shortcuts"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECEEF5] text-[#101010] shadow-lg transition-transform hover:scale-105"
        >
          <HelpCircle className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
        </button>
      </div>
    </div>
  );
}
