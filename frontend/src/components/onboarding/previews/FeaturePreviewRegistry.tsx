"use client";

import type { ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { FeatureId } from "@/lib/workspace-store";
import { NotetakerPreview } from "./NotetakerPreview";
import { TalkPreview } from "./TalkPreview";
import { SchedulerPreview } from "./SchedulerPreview";
import { EmailAssistantPreview } from "./EmailAssistantPreview";
import { SlackAssistantPreview } from "./SlackAssistantPreview";
import { VoiceAgentsPreview } from "./VoiceAgentsPreview";
import { ClipsPreview } from "./ClipsPreview";
import { FredBotsPreview } from "./FredBotsPreview";
import { FirefliesFlyPreview } from "./FirefliesFlyPreview";

/**
 * Registry mapping every one of the 9 Step-1 features to an independent preview component.
 */
export const FEATURE_PREVIEW_REGISTRY: Record<FeatureId, ComponentType> = {
  notetaker: NotetakerPreview,
  talk: TalkPreview,
  scheduler: SchedulerPreview,
  email_assistant: EmailAssistantPreview,
  slack_assistant: SlackAssistantPreview,
  voice_agents: VoiceAgentsPreview,
  clips: ClipsPreview,
  fred_bots: FredBotsPreview,
  fireflies_fly: FirefliesFlyPreview,
};

interface DynamicFeatureShowcaseProps {
  activeFeature: FeatureId;
}

export function DynamicFeatureShowcase({ activeFeature }: DynamicFeatureShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const PreviewComponent = FEATURE_PREVIEW_REGISTRY[activeFeature];

  return (
    <div className="relative flex w-full items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeFeature}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: "easeOut" }}
          className="flex w-full justify-center"
        >
          <PreviewComponent />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
