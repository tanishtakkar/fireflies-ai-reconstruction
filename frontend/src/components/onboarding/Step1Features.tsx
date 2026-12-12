"use client";

import type { ReactNode } from "react";
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  FileText,
  Mic,
  PlaySquare,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { GmailIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { FredMascot } from "@/components/ui/FredMascot";
import type { FeatureId } from "@/lib/workspace-store";
import { DynamicFeatureShowcase } from "./previews/FeaturePreviewRegistry";

interface FeatureOption {
  id: FeatureId;
  label: string;
  icon: ReactNode;
  iconBg: string;
}

const FEATURE_OPTIONS: FeatureOption[] = [
  { id: "notetaker", label: "Notetaker", icon: <FileText className="h-4 w-4 text-violet-300" />, iconBg: "bg-violet-500/20" },
  { id: "talk", label: "Talk", icon: <Mic className="h-4 w-4 text-pink-400" />, iconBg: "bg-pink-500/15" },
  { id: "scheduler", label: "Scheduler", icon: <Calendar className="h-4 w-4 text-teal-400" />, iconBg: "bg-teal-500/15" },
  { id: "email_assistant", label: "Email Assistant", icon: <GmailIcon className="h-4 w-4" />, iconBg: "bg-white/10" },
  { id: "slack_assistant", label: "Slack Assistant", icon: <SlackIcon className="h-4 w-4" />, iconBg: "bg-white/10" },
  { id: "voice_agents", label: "Voice Agents", icon: <Bot className="h-4 w-4 text-indigo-300" />, iconBg: "bg-indigo-500/15" },
  { id: "clips", label: "Clips", icon: <PlaySquare className="h-4 w-4 text-emerald-400" />, iconBg: "bg-emerald-500/15" },
  { id: "fred_bots", label: "Fred Bots", icon: <Sparkles className="h-4 w-4 text-sky-400" />, iconBg: "bg-sky-500/15" },
  { id: "fireflies_fly", label: "Fireflies Fly", icon: <Smartphone className="h-4 w-4 text-amber-400" />, iconBg: "bg-amber-500/15" },
];

interface Step1FeaturesProps {
  selectedFeatures: FeatureId[];
  activePreview: FeatureId;
  onToggleFeature: (id: FeatureId) => void;
  onFocusPreview: (id: FeatureId) => void;
  onContinue: () => void;
}

export function Step1FeaturesLeft({
  selectedFeatures,
  activePreview,
  onToggleFeature,
  onFocusPreview,
  onContinue,
}: Step1FeaturesProps) {
  return (
    <div className="max-w-[520px]">
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
        I&apos;m Fred! How can I help you get started?
      </h1>

      {/* Exact 3x3 Feature Grid (download.png) */}
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FEATURE_OPTIONS.map((item) => {
          const isSelected = selectedFeatures.includes(item.id);
          const isFocused = activePreview === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleFeature(item.id)}
              onMouseEnter={() => onFocusPreview(item.id)}
              onFocus={() => onFocusPreview(item.id)}
              aria-pressed={isSelected}
              className={`relative flex h-[112px] flex-col items-center justify-center gap-3 rounded-xl border p-3 text-center transition-all ${
                isSelected
                  ? "border-[#5B47D6] bg-[#161329] text-white shadow-[0_0_0_1px_rgba(124,92,255,0.25)]"
                  : isFocused
                    ? "border-[#343746] bg-[#181920] text-[#E5E7EB]"
                    : "border-[#22242D] bg-[#141519] text-[#D1D5DB] hover:border-[#323544] hover:bg-[#191A21]"
              }`}
            >
              {isSelected && (
                <span className="absolute right-2.5 top-2.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#7C5CFF] text-white">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              )}
              <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.iconBg}`}>
                {item.icon}
              </span>
              <span className="text-[12.5px] font-medium leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6B3BF5]"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
        <span className="text-xs text-[#6B7280]">
          {selectedFeatures.length} selected · click any tile to preview
        </span>
      </div>
    </div>
  );
}

export function Step1FeaturesRight({ activePreview }: { activePreview: FeatureId }) {
  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <DynamicFeatureShowcase activeFeature={activePreview} />
      <div className="pointer-events-none mt-8 self-end lg:absolute lg:bottom-4 lg:right-4 lg:mt-0">
        <FredMascot pose="standing" className="h-28 w-28 sm:h-32 sm:w-32" />
      </div>
    </div>
  );
}
