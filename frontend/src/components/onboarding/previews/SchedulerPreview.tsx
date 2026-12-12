"use client";

import { Calendar, Clock, Link2 } from "lucide-react";

export function SchedulerPreview() {
  const slots = ["10:00 AM", "11:30 AM", "2:00 PM", "4:15 PM"];
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-teal-500/30 bg-[#15181E] p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300">
            <Calendar className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">Fireflies Scheduler</div>
            <div className="text-[11px] text-[#9CA3AF]">30 min · Product Discovery</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-teal-500/15 px-2 py-0.5 text-[10px] font-medium text-teal-300">
          <Link2 className="h-3 w-3" />
          Booking Link
        </span>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-1.5 text-center text-[11px]">
        {[
          { day: "Mon", num: "14" },
          { day: "Tue", num: "15", active: true },
          { day: "Wed", num: "16" },
          { day: "Thu", num: "17" },
          { day: "Fri", num: "18" },
        ].map((d) => (
          <div
            key={d.day}
            className={`rounded-lg border py-2 ${
              d.active
                ? "border-teal-400/60 bg-teal-500/20 text-white"
                : "border-[#232630] bg-[#111216] text-[#9CA3AF]"
            }`}
          >
            <div>{d.day}</div>
            <div className="mt-0.5 font-semibold">{d.num}</div>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#9CA3AF]">
          <Clock className="h-3 w-3 text-teal-300" />
          Available slots · Tue, Dec 15
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {slots.map((slot, idx) => (
            <div
              key={slot}
              className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
                idx === 1
                  ? "border-violet-400/60 bg-violet-500/20 text-white"
                  : "border-[#232630] bg-[#111216] text-[#D1D5DB]"
              }`}
            >
              {slot}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
