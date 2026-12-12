"use client";

import { ArrowRight, Info, Mic, PhoneOff, Video, Zap } from "lucide-react";
import { FredMascot } from "@/components/ui/FredMascot";
import type { MeetingPreferences } from "@/lib/workspace-store";

interface Step2MeetingSettingsProps {
  prefs: MeetingPreferences;
  onChange: (next: MeetingPreferences) => void;
  onContinue: () => void;
}

export function Step2MeetingSettingsLeft({
  prefs,
  onChange,
  onContinue,
}: Step2MeetingSettingsProps) {
  return (
    <div className="max-w-[460px]">
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
        Important: Please review your meeting settings
      </h1>

      {/* Enable unlimited free transcripts toggle (download (2).png) */}
      <div className="mt-7 flex items-center justify-between gap-4 rounded-xl border border-[#23252F] bg-[#16171C] px-4 py-3.5">
        <div className="flex items-center gap-3">
          <Zap className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-medium text-white">Enable unlimited free transcripts</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.unlimitedFreeTranscripts}
          aria-label="Enable unlimited free transcripts"
          onClick={() =>
            onChange({
              ...prefs,
              unlimitedFreeTranscripts: !prefs.unlimitedFreeTranscripts,
            })
          }
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            prefs.unlimitedFreeTranscripts ? "bg-[#7C5CFF]" : "bg-[#2C2F3A]"
          }`}
        >
          <span
            className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white transition-transform ${
              prefs.unlimitedFreeTranscripts ? "translate-x-[22px]" : "translate-x-[3px]"
            }`}
          />
        </button>
      </div>

      {/* Dropdown 1: Meetings Fireflies will join */}
      <div className="mt-6">
        <label htmlFor="join-rule" className="block text-xs font-medium text-[#D1D5DB]">
          Meetings Fireflies will join:
        </label>
        <select
          id="join-rule"
          value={prefs.joinRule}
          onChange={(e) =>
            onChange({
              ...prefs,
              joinRule: e.target.value as MeetingPreferences["joinRule"],
            })
          }
          className="mt-2 w-full rounded-lg border border-[#262833] bg-[#15161B] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="all_web_conf">All meetings with web-conf link</option>
          <option value="owned_only">Only calendar events I own</option>
          <option value="manual_invite">Only when I invite fred@fireflies.ai</option>
        </select>
      </div>

      {/* Dropdown 2: Send meeting recaps to */}
      <div className="mt-5">
        <label htmlFor="recap-recipients" className="block text-xs font-medium text-[#D1D5DB]">
          Send meeting recaps to:
        </label>
        <select
          id="recap-recipients"
          value={prefs.recapRecipients}
          onChange={(e) =>
            onChange({
              ...prefs,
              recapRecipients: e.target.value as MeetingPreferences["recapRecipients"],
            })
          }
          className="mt-2 w-full rounded-lg border border-[#262833] bg-[#15161B] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="everyone_on_invite">Everyone on the invite</option>
          <option value="internal_team">Only teammates in my workspace</option>
          <option value="only_me">Only me</option>
        </select>
      </div>

      <div className="mt-7">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6B3BF5]"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Join-All & Share-All Info Callout (download (2).png) */}
      <div className="mt-7 flex items-center gap-2.5 rounded-lg border border-[#22242E] bg-[#15161B] px-3.5 py-2.5 text-xs text-[#9CA3AF]">
        <Info className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
        <span>Users on Join-All and Share-All settings get unlimited meeting transcripts.</span>
      </div>
    </div>
  );
}

export function Step2MeetingSettingsRight() {
  return (
    <div className="relative flex w-full max-w-[440px] flex-col items-center pt-14">
      {/* Peeking Fred Mascot above video call frame (download (2).png) */}
      <div className="relative z-10 -mb-6">
        <FredMascot pose="peeking" className="h-24 w-24" />
      </div>

      {/* Simulated 2-Participant Video Call Frame */}
      <div className="w-full rounded-2xl border border-[#22242E] bg-[#15161B] p-4 shadow-2xl">
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: "Hannah", role: "Product Lead", initials: "HL", tone: "from-violet-500/30 to-indigo-500/20" },
            { name: "Devon", role: "Staff Engineer", initials: "DM", tone: "from-emerald-500/25 to-teal-500/20" },
          ].map((p) => (
            <div
              key={p.name}
              className={`flex h-36 flex-col items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br ${p.tone} p-3 text-center`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-sm font-semibold text-white">
                {p.initials}
              </div>
              <div className="mt-2.5 text-xs font-semibold text-white">{p.name}</div>
              <div className="text-[10px] text-[#D1D5DB]">{p.role}</div>
            </div>
          ))}
        </div>

        {/* Call Controls */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#242630] text-[#D1D5DB]">
            <Mic className="h-4 w-4" />
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#242630] text-[#D1D5DB]">
            <Video className="h-4 w-4" />
          </span>
          <span className="inline-flex h-9 w-11 items-center justify-center rounded-full bg-[#B91C1C] text-white">
            <PhoneOff className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
