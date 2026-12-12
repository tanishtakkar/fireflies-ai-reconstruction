"use client";

import Link from "next/link";
import { CalendarCheck, CloudUpload, ListChecks, Rss } from "lucide-react";

/**
 * Reference-matched 4 Dashboard Quick-Action Cards (COMPARE2/download (2).png):
 * 1. Daily Brief -> /daily-brief
 * 2. Meeting Prep -> /meeting-prep
 * 3. Tasks -> /tasks
 * 4. Upload recording -> /meetings/import (transcript files supported; no audio STT)
 */
export function QuickActionCards() {
  const cards = [
    {
      title: "Daily Brief",
      description: "Today's meeting brief",
      href: "/daily-brief",
      tooltip: "Review your daily summary of persisted meetings and action items",
      icon: (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-indigo-500/20 text-indigo-300">
          <Rss className="h-4 w-4" />
        </span>
      ),
    },
    {
      title: "Meeting Prep",
      description: "Upcoming agendas",
      href: "/meeting-prep",
      tooltip: "Prepare talking points and context for upcoming meetings",
      icon: (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-amber-500/15 text-amber-300">
          <CalendarCheck className="h-4 w-4" />
        </span>
      ),
    },
    {
      title: "Tasks",
      description: "Your action items",
      href: "/tasks",
      tooltip: "Manage persisted action items across all meetings",
      icon: (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-violet-500/20 text-violet-300">
          <ListChecks className="h-4 w-4" />
        </span>
      ),
    },
    {
      title: "Upload recording",
      description: "Import transcript files",
      href: "/meetings/import",
      tooltip:
        "Supports .txt, .vtt, .srt, and .json transcript files (real audio/video STT is not currently implemented)",
      icon: (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#7045EA]/20 text-violet-300">
          <CloudUpload className="h-4 w-4" />
        </span>
      ),
    },
  ];

  return (
    <div className="mt-4 grid w-full max-w-[600px] grid-cols-2 gap-2.5 lg:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.title}
          href={card.href}
          title={card.tooltip}
          className="ff-card-hover ff-interactive group flex min-h-[118px] flex-col justify-between rounded-[12px] border border-[#222222] bg-[#141414] p-3.5 transition-colors hover:border-[#303030] hover:bg-[#191919]"
        >
          <div>{card.icon}</div>
          <div className="mt-3.5">
            <div className="text-[13px] font-medium leading-snug tracking-[-0.01em] text-[#F2F2F2] group-hover:text-white">
              {card.title}
            </div>
            <div className="mt-0.5 text-[11.5px] leading-snug text-[#808080]">
              {card.description}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
