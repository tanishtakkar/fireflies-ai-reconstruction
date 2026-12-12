"use client";

import { Send, Sparkles } from "lucide-react";
import { GmailIcon } from "@/components/ui/BrandIcons";

export function EmailAssistantPreview() {
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-[#2A2D3A] bg-[#15161D] p-5 shadow-xl">
      <div className="flex items-center justify-between border-b border-[#222430] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
            <GmailIcon className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Email Assistant</div>
            <div className="text-[11px] text-[#9CA3AF]">Auto-drafted from Marketing Sync</div>
          </div>
        </div>
        <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-medium text-violet-300">
          Draft Ready
        </span>
      </div>

      <div className="mt-3.5 space-y-2 text-xs">
        <div className="flex gap-2 text-[#9CA3AF]">
          <span className="w-12 shrink-0 text-[#6B7280]">To:</span>
          <span className="text-[#E5E7EB]">sarah@acme.demo, marcus@acme.demo</span>
        </div>
        <div className="flex gap-2 text-[#9CA3AF]">
          <span className="w-12 shrink-0 text-[#6B7280]">Subject:</span>
          <span className="font-medium text-white">Follow-up: Q4 Campaign Priorities</span>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-[#232632] bg-[#101116] p-3.5 text-xs leading-relaxed text-[#D1D5DB]">
        <div className="mb-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-violet-300">
          <Sparkles className="h-3 w-3" />
          Generated from 3 action items
        </div>
        <p>
          Hi everyone—recapping today&apos;s call: Sarah will finalize ad creatives by Friday and
          Marcus will share the launch timeline in #growth.
        </p>
      </div>

      <div className="mt-3.5 flex items-center justify-between text-[11px]">
        <span className="text-[#6B7280]">Demo inbox preview</span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C5CFF] px-3 py-1.5 font-semibold text-white">
          <Send className="h-3 w-3" />
          Send Draft
        </span>
      </div>
    </div>
  );
}
