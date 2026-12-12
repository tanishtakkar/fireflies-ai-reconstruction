"use client";

import { useState } from "react";
import { ArrowRight, BarChart3, Bot, CheckCircle2, Download, Sparkles } from "lucide-react";
import { GoogleMeetIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";

interface Step4OptionalTrialProps {
  onContinueFree: () => void;
  onGoToDashboardFree: () => void;
}

/**
 * Step 4 — Optional Promotional Introduction (download (5).png).
 * STRICT FREE-ACCESS GUARANTEE:
 * - Zero credit card, expiry, CVC, billing address, or Stripe checkout fields.
 * - download (6).png is explicitly excluded.
 * - Both "Continue with Free Plan" and top-right X grant full free workspace access.
 */
export function Step4OptionalTrialLeft({
  onContinueFree,
  onGoToDashboardFree,
}: Step4OptionalTrialProps) {
  const [proModalOpen, setProModalOpen] = useState(false);

  return (
    <div className="max-w-[440px]">
      {/* Promotional Ribbon (download (5).png) */}
      <div className="inline-flex items-center gap-2.5 rounded-xl border border-violet-500/35 bg-gradient-to-r from-[#1A1233] via-[#26184D] to-[#1A1233] px-4 py-2 text-xs font-semibold text-white">
        <span className="tracking-wider">FREE WORKSPACE</span>
        <span className="rounded bg-[#7C4DFF] px-2 py-0.5 text-[10px] font-bold">
          NO CARD NEEDED
        </span>
      </div>

      <h1 className="mt-7 text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
        Explore Fireflies — Free Forever Plan
      </h1>
      <p className="mt-2 text-sm text-[#9CA3AF]">
        Get full access to transcripts, AI summaries, action items, and search with zero payment
        required.
      </p>

      <ul className="mt-7 space-y-3.5 text-sm text-[#E5E7EB]">
        <li className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <span>Unlimited transcription &amp; AI notes</span>
        </li>
        <li className="flex items-center gap-3">
          <BarChart3 className="h-4 w-4 text-pink-400" />
          <span>Conversation intelligence &amp; speaker analytics</span>
        </li>
        <li className="flex items-center gap-3">
          <Bot className="h-4 w-4 text-indigo-400" />
          <span>AskFred — AI Assistant</span>
        </li>
        <li className="flex items-center gap-3">
          <Download className="h-4 w-4 text-teal-400" />
          <span>Export transcripts in Markdown, TXT, VTT &amp; JSON</span>
        </li>
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onContinueFree}
          className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6B3BF5]"
        >
          Continue with Free Plan
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setProModalOpen(true)}
          className="rounded-lg border border-[#2C2F3D] bg-[#15161B] px-4 py-2.5 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/5 hover:text-white"
        >
          Compare Plans
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>No credit card required. Full dashboard access included.</span>
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-[#6B7280]">
        You can also click the top-right <strong className="text-[#9CA3AF]">×</strong> button at
        any time to jump directly into your free dashboard.
      </p>

      {/* Non-Payment Informational Plan Comparison Modal */}
      <Modal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title="Free Plan vs. Business Tier (Informational)"
        description="Payment collection is intentionally disabled in this demonstration. Every core feature works on the Free Plan."
      >
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
            <div className="font-semibold text-emerald-300">Free Plan (Active — $0)</div>
            <p className="mt-1 text-[#D1D5DB]">
              Meetings Library, 3-Column Meeting Detail, Synchronized Playback, Inline Transcript
              Editing, AI Summaries, Action Items, FTS5 Search, and Imports/Exports.
            </p>
          </div>
          <div className="rounded-xl border border-[#262834] bg-[#16171E] p-3.5">
            <div className="font-semibold text-white">Enterprise / Business (Reference Only)</div>
            <p className="mt-1 text-[#9CA3AF]">
              Multi-tenant SSO, custom retention policies, and live third-party OAuth connectors
              are documented as future architecture extensions.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProModalOpen(false)}
              className="rounded-lg border border-[#2C2F3D] px-3.5 py-2 text-[#D1D5DB] hover:bg-white/5"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                setProModalOpen(false);
                onGoToDashboardFree();
              }}
              className="rounded-lg bg-[#7C4DFF] px-4 py-2 font-semibold text-white hover:bg-[#6B3BF5]"
            >
              Open Free Dashboard →
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function Step4OptionalTrialRight() {
  return (
    <div className="flex w-full max-w-[360px] flex-col items-center space-y-2.5">
      {[
        { label: "Send notes to Notion", opacity: "opacity-45" },
        { label: "Updated CRM · HubSpot", opacity: "opacity-80" },
        { label: "Task updated · Linear", opacity: "opacity-95" },
      ].map((pill) => (
        <div
          key={pill.label}
          className={`rounded-full border border-[#252732] bg-[#181920] px-4 py-1.5 text-xs text-[#D1D5DB] ${pill.opacity}`}
        >
          {pill.label}
        </div>
      ))}

      <div className="w-full rounded-2xl border border-[#252732] bg-[#15161C] p-5 shadow-2xl">
        <div className="flex items-center gap-2.5">
          <GoogleMeetIcon className="h-4 w-4" />
          <div>
            <div className="text-sm font-semibold text-white">Marketing Sync</div>
            <div className="text-[11px] text-[#6B7280]">Nov 11, 11:30 AM</div>
          </div>
        </div>
        <div className="mt-4 text-xs font-medium text-[#D1D5DB]">Priorities</div>
        <ul className="mt-2 space-y-2 text-xs text-[#D1D5DB]">
          <li>• Q4 Campaigns: Finalize on the creative ads</li>
          <li className="h-2 w-4/5 rounded-full bg-[#242630]" />
          <li className="h-2 w-3/5 rounded-full bg-[#242630]" />
        </ul>
      </div>

      {[
        { label: "Add task to ClickUp", opacity: "opacity-95" },
        { label: "Contact updated", opacity: "opacity-80" },
        { label: "Sync meeting notes", icon: <SlackIcon className="h-3.5 w-3.5" />, opacity: "opacity-90" },
      ].map((pill) => (
        <div
          key={pill.label}
          className={`inline-flex items-center gap-2 rounded-full border border-[#252732] bg-[#181920] px-4 py-1.5 text-xs text-[#D1D5DB] ${pill.opacity}`}
        >
          {pill.icon}
          <span>{pill.label}</span>
        </div>
      ))}
    </div>
  );
}
