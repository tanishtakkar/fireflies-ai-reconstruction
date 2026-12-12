"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Headphones,
  Laptop,
  Monitor,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function DesktopAppPreviewPage() {
  const [osTab, setOsTab] = useState<"macos" | "windows">("macos");

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* HERO: Midnight Slate-Indigo Native Desktop Capture Preview */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#070B1E] via-[#101836] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
                <Monitor className="h-3.5 w-3.5" />
                Desktop App Preview · macOS &amp; Windows
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Desktop App
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Bot-free meeting capture straight from your menu bar. Record system audio and
                microphone across Zoom, Google Meet, Microsoft Teams, and Slack Huddles with zero
                guest bot joining the call.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Use Web Workspace Free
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

              {/* OS Switcher + Interactive Desktop Menu-Bar Mockup */}
              <div className="mt-10 flex justify-center">
                <div className="inline-flex rounded-xl border border-white/15 bg-white/[0.04] p-1">
                  {(["macos", "windows"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setOsTab(tab)}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                        osTab === tab
                          ? "bg-[#7045EA] text-white"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      {tab === "macos" ? "macOS (Apple Silicon & Intel)" : "Windows 11 / 10"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-white/15 bg-[#0D101B] p-6 text-left shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs text-white/55">
                  <span>
                    {osTab === "macos"
                      ? "macOS Menu Bar · CoreAudio Tap"
                      : "Windows System Tray · WASAPI Loopback"}
                  </span>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    BOT-FREE CAPTURE
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="rounded-xl border border-white/10 bg-[#141826] p-4 sm:col-span-5">
                    <p className="text-xs font-semibold text-white">Upcoming Auto-Detect</p>
                    <div className="mt-3 space-y-2 text-[11px] text-white/75">
                      <div className="rounded-lg border border-[#7045EA]/40 bg-[#7045EA]/15 p-2.5">
                        <p className="font-semibold text-white">Product Roadmap Sync</p>
                        <p className="text-white/60">Zoom · Detected active call</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-black/35 p-2.5">
                        <p className="font-medium text-white/85">Design Critique</p>
                        <p className="text-white/50">Slack Huddle · 2:30 PM</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/50 p-4 sm:col-span-7">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">Dual-Channel Audio</span>
                        <span className="font-mono text-[#A78BFA]">14:22</span>
                      </div>
                      <div className="mt-4 space-y-3 text-[11px]">
                        <div>
                          <div className="flex justify-between text-white/60">
                            <span>System Audio (Remote Speakers)</span>
                            <span>Active</span>
                          </div>
                          <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                            <div className="h-2 w-[78%] rounded-full bg-sky-400" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-white/60">
                            <span>Local Microphone</span>
                            <span>Active</span>
                          </div>
                          <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                            <div className="h-2 w-[54%] rounded-full bg-[#7045EA]" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-[11px] text-white/50">
                      Preview build concept — native installers are not distributed from this local
                      web reconstruction.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DESKTOP ADVANTAGES */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: <Volume2 className="h-5 w-5 text-sky-300" />,
                  title: "Zero Meeting Bot Required",
                  body: "Capture calls cleanly at the OS audio layer without an extra participant tile appearing in sensitive customer calls.",
                },
                {
                  icon: <Cpu className="h-5 w-5 text-[#A78BFA]" />,
                  title: "Low-Overhead Native Footprint",
                  body: "Built to sit quietly in your menu bar or system tray while auto-detecting active conferencing apps.",
                },
                {
                  icon: <Headphones className="h-5 w-5 text-emerald-300" />,
                  title: "Works With Any Call App",
                  body: "Supports Zoom, Google Meet, Microsoft Teams, Discord, and Slack Huddles with unified workspace sync.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                  {item.icon}
                  <h2 className="mt-4 text-base font-semibold text-white">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Start Capturing Meetings In Your Browser Today"
            subtitle="While the native desktop installer is in Preview, the full Fireflies web workspace is ready now."
            primaryLabel="Get Started For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          >
            <div className="mt-4 flex justify-center gap-4 text-xs text-white/55">
              <span className="inline-flex items-center gap-1">
                <Laptop className="h-3.5 w-3.5 text-[#A78BFA]" /> Full web app available immediately
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Free plan requires no card
              </span>
            </div>
          </MarketingBottomCta>
        </>
      )}
    </MarketingShell>
  );
}
