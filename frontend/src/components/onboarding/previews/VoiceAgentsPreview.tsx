"use client";

import { Bot, CheckCircle2, PhoneCall } from "lucide-react";

export function VoiceAgentsPreview() {
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-indigo-500/30 bg-[#151620] p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
            <Bot className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Voice Agents</div>
            <div className="text-[11px] text-[#9CA3AF]">Inbound Qualification Agent</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          <PhoneCall className="h-3 w-3" />
          Active
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {[
          { step: "1. Greet & identify caller intent", status: "Completed" },
          { step: "2. Capture team size & timeline", status: "In progress" },
          { step: "3. Book discovery slot & log CRM note", status: "Queued" },
        ].map((node, idx) => (
          <div
            key={node.step}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
              idx === 1
                ? "border-indigo-400/50 bg-indigo-500/15 text-white"
                : "border-[#232633] bg-[#111218] text-[#D1D5DB]"
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${idx === 0 ? "text-emerald-400" : "text-indigo-400"}`}
              />
              {node.step}
            </span>
            <span className="text-[10px] text-[#9CA3AF]">{node.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
