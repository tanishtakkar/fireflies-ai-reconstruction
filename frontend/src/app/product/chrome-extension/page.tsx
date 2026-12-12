"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookmarkCheck,
  Chrome,
  Film,
  Sparkles,
  Video,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
} from "@/components/marketing/primitives/MarketingPrimitives";

export default function ChromeExtensionPreviewPage() {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* HERO: Royal-Blue & Emerald Browser Side-Panel Preview */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#071A2F] via-[#0F2747] to-black px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-200">
                <Chrome className="h-3.5 w-3.5" />
                Chrome Extension Preview · Google Meet &amp; Browser Tabs
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Chrome Extension
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                Capture Google Meet calls, Loom-style browser clips, and live highlights straight
                from your Chrome toolbar — with a side-panel transcript that stays right next to
                your call.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Get Started For Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/product/clips"
                  className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Explore Fireflies Clips
                </Link>
              </div>

              {/* Interactive Chrome Window + Floating Side-Panel Transcript Mockup */}
              <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0D1119] text-left shadow-2xl">
                {/* Browser Chrome Bar */}
                <div className="flex items-center justify-between border-b border-white/10 bg-[#141925] px-4 py-2.5 text-[11px] text-white/60">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="rounded bg-black/50 px-3 py-0.5 font-mono text-[10px] text-white/75">
                    meet.google.com/abc-defg-hij
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#7045EA] px-2 py-0.5 text-[10px] font-semibold text-white">
                    FF Extension Active
                  </span>
                </div>

                {/* Split: Meet Call Canvas + Fireflies Side Panel */}
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="flex flex-col items-center justify-center bg-[#0A0D14] p-8 md:col-span-7">
                    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
                      <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#171C2A]">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/25 text-xs font-bold text-sky-200">
                          AR
                        </span>
                        <span className="mt-2 text-[11px] text-white/75">Alex Rivera</span>
                      </div>
                      <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#171C2A]">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/25 text-xs font-bold text-emerald-200">
                          SC
                        </span>
                        <span className="mt-2 text-[11px] text-white/75">Sarah Chen</span>
                      </div>
                    </div>
                    <p className="mt-4 text-[11px] text-white/45">
                      Browser tab capture · No external bot required
                    </p>
                  </div>

                  {/* Extension Side Panel */}
                  <div className="border-t border-white/10 bg-[#121218] p-5 md:col-span-5 md:border-l md:border-t-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#C4B5FD]">
                        Fireflies Side Panel
                      </span>
                      <span className="font-mono text-[10px] text-emerald-300">● REC 11:04</span>
                    </div>
                    <div className="mt-4 space-y-2.5 text-[11px] text-white/80">
                      <div className="rounded-lg border border-white/[0.06] bg-black/45 p-2.5">
                        <span className="font-semibold text-white">Sarah: </span>
                        Let&apos;s ship the updated onboarding checklist on Monday.
                      </div>
                      <div className="rounded-lg border border-white/[0.06] bg-black/45 p-2.5">
                        <span className="font-semibold text-white">Alex: </span>
                        I&apos;ll run the Playwright QA suite before release.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBookmarked((v) => !v)}
                      className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        bookmarked
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                          : "border-[#7045EA]/50 bg-[#7045EA]/20 text-white hover:bg-[#7045EA]/35"
                      }`}
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      {bookmarked ? "Moment Bookmarked at 11:04" : "Bookmark Key Moment"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* EXTENSION HIGHLIGHTS */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    icon: <Video className="h-5 w-5 text-emerald-300" />,
                    title: "Direct Google Meet Capture",
                    body: "Record browser meetings directly from Chrome with real-time transcript bookmarks.",
                  },
                  {
                    icon: <Film className="h-5 w-5 text-[#A78BFA]" />,
                    title: "Built-In Fireflies Clips",
                    body: "Switch from meeting capture to screen recording in one click to share walkthroughs.",
                  },
                  {
                    icon: <Sparkles className="h-5 w-5 text-sky-300" />,
                    title: "Instant Workspace Sync",
                    body: "Every captured session lands in your Meetings Library with AI summaries and tasks.",
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-2xl border border-white/10 bg-[#0D0D11] p-6">
                    {c.icon}
                    <h2 className="mt-4 text-base font-semibold text-white">{c.title}</h2>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">{c.body}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-center text-xs text-white/45">
                Preview status: Chrome Web Store packaging is not distributed from this local demo.
              </p>
            </div>
          </section>

          <DarkEmeraldSecuritySection />

          <MarketingBottomCta
            title="Bring Fireflies Into Every Browser Tab"
            subtitle="Sign up free or request a demo to explore the complete meeting intelligence workspace."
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
