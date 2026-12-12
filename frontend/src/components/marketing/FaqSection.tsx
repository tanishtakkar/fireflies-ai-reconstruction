"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";

const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "What is Fireflies?",
    answer:
      "Fireflies is an AI meeting assistant and conversation intelligence workspace that organizes transcripts, structured summaries, speaker insights, and action items across your team's meetings.",
  },
  {
    question: "What is an AI assistant for work?",
    answer:
      "An AI assistant for work captures context from meetings, drafts follow-ups, highlights blockers in daily briefs, and helps you search across past decisions in seconds.",
  },
  {
    question: "What products does Fireflies offer?",
    answer:
      "This reconstruction covers Notetaker, Talk, Scheduler, Email Assistant, Slack Assistant, Voice Agents, Clips, Fred Bots, and Fireflies Fly—all accessible via the free demonstration workspace.",
  },
  {
    question: "How is Fireflies different from Otter, Granola, and other AI notetakers?",
    answer:
      "Fireflies combines speaker-labeled transcripts, synchronized playback, cross-meeting full-text search, structured action-item tracking, and workflow integrations in one dark workspace.",
  },
  {
    question: "What are AI Skills?",
    answer:
      "AI Skills are modular workflows that extract structured summaries, decisions, questions, and follow-up tasks tailored to engineering, sales, product, or recruiting teams.",
  },
  {
    question: "What are Voice Agents?",
    answer:
      "Voice Agents are conversational workflows designed to handle routine scheduling, intake, and call follow-up scripts—demonstrated locally in our onboarding showcase.",
  },
  {
    question: "What tools does Fireflies work with?",
    answer:
      "Fireflies integrates conceptually with Zoom, Google Meet, Microsoft Teams, Slack, Gmail, Google Calendar, HubSpot, Salesforce, Notion, Linear, and Jira (modeled as local demo connections here).",
  },
  {
    question: "Does Fireflies connect with Claude or other AI tools?",
    answer:
      "Exported transcripts and summaries in Markdown, JSON, TXT, and VTT can be used seamlessly with any downstream AI assistant or documentation workflow.",
  },
  {
    question: "Is my data safe with Fireflies?",
    answer:
      "In this local reconstruction, data is persisted in a local SQLite database inside your workspace environment. Do not upload real confidential or sensitive recordings to shared demo deployments.",
  },
  {
    question: "Does Fireflies use my data to train AI models?",
    answer:
      "No—this local reconstruction processes transcripts deterministically on your backend and does not send meeting data to third-party training pipelines.",
  },
  {
    question: "Does Fireflies record without people knowing?",
    answer:
      "No—in the reference workflow, Fred joins visibly as a meeting participant, and meeting settings let you control exactly which meetings are joined and who receives recaps.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="faq" className="bg-[#0B0C0E] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-[34px]">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#9CA3AF]">
            Everything you need to know about the Fireflies workflow, free-plan access, and local
            demo workspace.
          </p>
        </div>

        <div className="divide-y divide-[#1E2028] border-t border-[#1E2028] lg:col-span-7 lg:border-t-0">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left text-[15px] font-medium text-[#F3F4F6] transition-colors hover:text-white"
                >
                  <span>{item.question}</span>
                  <span className="shrink-0 text-[#9CA3AF]">
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pr-8 text-sm leading-relaxed text-[#9CA3AF]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
