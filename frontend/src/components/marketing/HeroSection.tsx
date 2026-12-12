"use client";

import Link from "next/link";
import { ArrowRight, Lock, Search, Share2, Sparkles, Star, Video } from "lucide-react";

interface HeroSectionProps {
  onRequestDemo: () => void;
}

export function HeroSection({ onRequestDemo }: HeroSectionProps) {
  return (
    <section id="hero" className="ff-hero-bg relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
      <div className="mx-auto max-w-5xl text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.08]">
          The #1 AI Notetaker For Your Meetings
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-[#C4C7D4] sm:text-lg">
          Transcribe, summarize, search, and analyze all your team conversations.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-[#7C5CFF] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-colors hover:bg-[#6B46FF]"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onRequestDemo}
            className="inline-flex items-center rounded-lg border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
          >
            Request Demo
          </button>
        </div>

        {/* Rating + Compliance Pill (Reference _89npk...) */}
        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/10 bg-[#15162B]/90 px-4 py-1.5 text-xs text-[#D1D5DB]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#FF492C] text-[10px] font-bold text-white">
              G
            </span>
            Rated 4.8 / 5
            <span className="inline-flex items-center text-amber-400" aria-label="5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-amber-400" />
              ))}
            </span>
          </span>
          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 text-[#9CA3AF]">
            <Lock className="h-3 w-3 text-violet-300" />
            GDPR, SOC2, More
          </span>
          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
          <span className="text-[10px] uppercase tracking-wider text-violet-300/80">
            Demo Reference
          </span>
        </div>
      </div>

      {/* Product Preview Frame (_89npk...) */}
      <div className="mx-auto mt-10 max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-[#111827] shadow-[0_24px_80px_rgba(124,58,237,0.22)]">
          {/* Mock App Topbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-medium text-gray-400"># Sales</span>
              <span>/</span>
              <span className="font-semibold text-gray-900">Kickoff Call – Fireflies.ai x Acme</span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                REC
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#7C5CFF] px-3 py-1 text-[11px] font-semibold text-white">
                <Share2 className="h-3 w-3" />
                Share
              </span>
            </div>
          </div>

          {/* 2-Pane Preview Body */}
          <div className="grid grid-cols-1 divide-y divide-gray-200 md:grid-cols-12 md:divide-x md:divide-y-0">
            <div className="p-5 md:col-span-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Kickoff Call – Fireflies.ai x Acme
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">Sarah Watts, +3 · Mar 15 · 11:30 AM</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700">
                  <Video className="h-3.5 w-3.5 text-violet-600" />
                  Video
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sales Notes · AI Summary
                </div>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-gray-700">
                  <li>• Confirmed Q2 rollout timeline across 45 sales &amp; customer success seats.</li>
                  <li>• Automated CRM recap sync to HubSpot and Slack #deals prioritized for week 1.</li>
                  <li>• Follow-up security questionnaire scheduled with IT lead by Thursday.</li>
                </ul>
              </div>
            </div>

            <div className="bg-gray-50/70 p-5 md:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-800">Transcript</span>
                <span className="text-[11px] text-gray-400">Preview</span>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-400">
                <Search className="h-3.5 w-3.5" />
                Search across transcript...
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">Sarah</span>
                    <span className="text-[11px] font-medium text-violet-600">00:53</span>
                  </div>
                  <p className="mt-0.5 text-gray-600">
                    We&apos;re aiming for a seamless onboarding experience, especially around the
                    integrations and action item tracking.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">Marcus</span>
                    <span className="text-[11px] font-medium text-violet-600">01:18</span>
                  </div>
                  <p className="mt-0.5 text-gray-600">
                    Great—let&apos;s connect Slack and Calendar first so every weekly sync is captured
                    automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
