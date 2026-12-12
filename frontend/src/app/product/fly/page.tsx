"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  FileAudio,
  Mic,
  Pause,
  Play,
  Radio,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

const LIVE_CHUNKS = [
  { time: "00:04", speaker: "Maya", text: "Let's lock the Q3 field research interviews before Friday." },
  { time: "00:12", speaker: "Daniel", text: "Agreed — I'll record the whiteboard session on the fly and sync notes." },
  { time: "00:19", speaker: "Maya", text: "Perfect, make sure action items route straight to the product channel." },
];

export default function FirefliesFlyPreviewPage() {
  const [simRecording, setSimRecording] = useState(true);

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* HERO: Cosmic Indigo-Amber Ambient Capture Preview */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#0E0724] via-[#1C1038] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-200">
                <Radio className="h-3.5 w-3.5" />
                Product Preview · Coming Soon
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies FLY
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Instant, zero-setup ambient capture for hallway chats, whiteboard sessions, and
                impromptu voice memos — turning spoken ideas into structured transcripts and tasks.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Get Started For Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={openRequestDemo}
                  className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Request Demo
                </button>
              </div>

              {/* Interactive Ambient Recorder Stage */}
              <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-white/15 bg-[#100D1B] p-6 text-left shadow-2xl sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSimRecording((v) => !v)}
                      aria-label={simRecording ? "Pause preview recording" : "Resume preview recording"}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7045EA] text-white transition-colors hover:bg-[#5E35D4]"
                    >
                      {simRecording ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Whiteboard Sync · Ambient Capture
                      </p>
                      <p className="text-xs text-white/50">
                        {simRecording ? "Live waveform preview active" : "Preview paused"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 font-mono text-xs text-amber-300">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        simRecording ? "animate-pulse bg-rose-500" : "bg-white/30"
                      }`}
                    />
                    00:24 · FLY
                  </span>
                </div>

                {/* Animated Waveform Bars */}
                <div className="my-5 flex h-12 items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] bg-black/50 px-4">
                  {[22, 40, 28, 65, 48, 82, 36, 70, 52, 88, 44, 60, 30, 74, 46, 58, 32, 64, 40, 26].map(
                    (h, i) => (
                      <span
                        key={i}
                        className={`w-1.5 rounded-full transition-all duration-300 ${
                          simRecording ? "bg-gradient-to-t from-[#7045EA] to-amber-300" : "bg-white/20"
                        }`}
                        style={{ height: `${simRecording ? h : 18}%` }}
                      />
                    ),
                  )}
                </div>

                {/* Live Transcript Stream */}
                <div className="space-y-2.5">
                  {LIVE_CHUNKS.map((chunk) => (
                    <div
                      key={chunk.time}
                      className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-mono text-[11px] text-[#A78BFA]">{chunk.time}</span>
                      <div>
                        <span className="font-semibold text-white">{chunk.speaker}: </span>
                        <span className="text-white/75">{chunk.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* CAPABILITIES */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    icon: <AudioLines className="h-5 w-5 text-amber-300" />,
                    title: "One-Tap Ambient Capture",
                    body: "Capture ad-hoc desk conversations and voice notes without scheduling a calendar invite first.",
                  },
                  {
                    icon: <WifiOff className="h-5 w-5 text-[#A78BFA]" />,
                    title: "Offline-Friendly Buffer",
                    body: "Designed to record reliably on the move and upload transcripts once connectivity returns.",
                  },
                  {
                    icon: <Sparkles className="h-5 w-5 text-emerald-300" />,
                    title: "Instant Workspace Sync",
                    body: "Try transcript upload right now in our live workspace via Meetings Import with full FTS5 search.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                    {c.icon}
                    <h2 className="mt-4 text-base font-semibold text-white">{c.title}</h2>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">{c.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-10 rounded-2xl border border-amber-400/20 bg-amber-500/[0.06] p-5 text-xs leading-relaxed text-amber-100/85">
                <strong className="font-semibold text-amber-200">Preview Status:</strong> Fireflies
                FLY hardware/ambient capture is shown as a product preview. In this full-stack web
                application, you can import `.txt`, `.vtt`, or `.srt` transcripts immediately inside
                the workspace after signing in.
              </div>
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Capture Every Spontaneous Idea With Fireflies"
            subtitle="Sign up free to explore live transcript imports, synchronized playback, and AskFred."
            primaryLabel="Get Started For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          >
            <div className="mt-4 flex justify-center gap-4 text-xs text-white/60">
              <span className="inline-flex items-center gap-1">
                <Mic className="h-3.5 w-3.5 text-[#A78BFA]" /> Voice-first workflow
              </span>
              <span className="inline-flex items-center gap-1">
                <FileAudio className="h-3.5 w-3.5 text-[#A78BFA]" /> Transcript import ready today
              </span>
            </div>
          </MarketingBottomCta>
        </>
      )}
    </MarketingShell>
  );
}
