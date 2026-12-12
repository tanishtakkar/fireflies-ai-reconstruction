"use client";

import { Calendar, CheckCircle2, Mic } from "lucide-react";
import { GmailIcon, GoogleMeetIcon, SlackIcon } from "@/components/ui/BrandIcons";

/**
 * Contextual preview for Notetaker (matching download.png stacked activity pills + brief card).
 */
export function NotetakerPreview() {
  return (
    <div className="w-full max-w-[360px] space-y-2.5">
      <div className="rounded-xl border border-violet-500/35 bg-[#181924] p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <GoogleMeetIcon className="h-4 w-4" />
            <span>Marketing sync · Daily Brief</span>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            Transcribed
          </span>
        </div>
        <ul className="mt-3 space-y-1.5 text-xs text-[#D1D5DB]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-violet-400" />
            <span>Finalize Q4 campaign messaging &amp; timeline</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-violet-400" />
            <span>Share speaker-labeled recap with #growth</span>
          </li>
        </ul>
      </div>

      {[
        { icon: <Mic className="h-3.5 w-3.5 text-pink-400" />, title: "Talk", sub: "Dictate my follow-up email" },
        { icon: <Calendar className="h-3.5 w-3.5 text-teal-400" />, title: "Scheduler", sub: "My availability time slots" },
        { icon: <SlackIcon className="h-3.5 w-3.5" />, title: "Slack", sub: "Send meeting brief to #deals" },
        { icon: <GmailIcon className="h-3.5 w-3.5" />, title: "Gmail", sub: "Inbox organised" },
      ].map((pill, i) => (
        <div
          key={pill.title}
          className="flex items-center gap-2.5 rounded-xl border border-[#23252F] bg-[#16171C]/90 px-4 py-2.5 text-xs"
          style={{ opacity: 1 - i * 0.14 }}
        >
          {pill.icon}
          <span className="font-medium text-white">{pill.title}</span>
          <span className="text-[#6B7280]">·</span>
          <span className="truncate text-[#9CA3AF]">{pill.sub}</span>
        </div>
      ))}
    </div>
  );
}
