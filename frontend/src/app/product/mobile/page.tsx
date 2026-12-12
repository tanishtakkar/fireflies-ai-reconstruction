"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Mic,
  Smartphone,
  Sparkles,
  Wifi,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function MobilePreviewPage() {
  const [phoneScreen, setPhoneScreen] = useState<"recorder" | "askfred">("recorder");

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* HERO: Deep Plum-Magenta Mobile Companion Preview */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#160624] via-[#260D3E] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="text-left lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-medium text-fuchsia-200">
                  <Smartphone className="h-3.5 w-3.5" />
                  Mobile Preview · Responsive Web Available Now
                </div>

                <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  Fireflies Mobile
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                  Record in-person meetings, review Daily Briefs on your commute, and ask Fred
                  questions about any past conversation right from your pocket.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/auth/signup"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                  >
                    Open Mobile Web App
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

                <p className="mt-5 text-xs text-white/50">
                  Preview notice: Native iOS/Android store packages are not published for this demo;
                  every workspace screen is fully responsive on mobile browsers.
                </p>
              </div>

              {/* Right Interactive Dual-Screen Phone Mockup */}
              <div className="flex flex-col items-center lg:col-span-6">
                <div className="mb-4 inline-flex rounded-xl border border-white/15 bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => setPhoneScreen("recorder")}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      phoneScreen === "recorder"
                        ? "bg-[#7045EA] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    In-Person Recorder
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneScreen("askfred")}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      phoneScreen === "askfred"
                        ? "bg-[#7045EA] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    Mobile AskFred
                  </button>
                </div>

                <div className="w-72 rounded-[36px] border-4 border-white/15 bg-[#0E0D14] p-4 shadow-2xl">
                  <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/15" />

                  {phoneScreen === "recorder" ? (
                    <div className="space-y-4 rounded-2xl bg-[#161422] p-4 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-rose-300">
                        ● RECORDING IN-PERSON
                      </span>
                      <p className="text-sm font-semibold text-white">Coffee Chat · Client Sync</p>
                      <p className="font-mono text-2xl font-bold text-[#C4B5FD]">08:42</p>
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#7045EA] text-white shadow-lg shadow-violet-900/50">
                        <Mic className="h-6 w-6" />
                      </div>
                      <p className="text-[11px] text-white/55">
                        Auto-syncs transcript &amp; summary to your workspace
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 rounded-2xl bg-[#161422] p-4 text-left">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
                        <Bot className="h-4 w-4" />
                        AskFred Mobile
                      </div>
                      <div className="rounded-xl bg-[#7045EA]/25 px-3 py-2 text-[11px] text-white">
                        What were my action items from yesterday&apos;s investor call?
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/50 p-3 text-[11px] leading-relaxed text-white/80">
                        1. Send Q3 retention breakdown to Sarah by Thursday.
                        <br />
                        2. Confirm enterprise pilot kickoff timeline.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* MOBILE CAPABILITIES */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: <Mic className="h-5 w-5 text-fuchsia-300" />,
                  title: "In-Person Meeting Capture",
                  body: "Place your phone on the table during boardrooms, site visits, or interviews and capture crisp notes.",
                },
                {
                  icon: <Sparkles className="h-5 w-5 text-[#A78BFA]" />,
                  title: "Commute-Ready Briefs",
                  body: "Skim Daily Briefs, Meeting Prep talking points, and open tasks from any mobile browser.",
                },
                {
                  icon: <Wifi className="h-5 w-5 text-emerald-300" />,
                  title: "Always In Sync",
                  body: "Every meeting note, search query, and AskFred thread stays synchronized with your desktop workspace.",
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
            title="Take Fireflies Wherever You Meet"
            subtitle="Launch the responsive web workspace free on desktop or mobile."
            primaryLabel="Get Started For Free"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
