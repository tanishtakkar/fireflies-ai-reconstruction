"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AtSign,
  CheckCircle2,
  ChevronDown,
  Globe,
  Keyboard,
  Lock,
  Mail,
  MessageSquare,
  Mic,
  Monitor,
  PenLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  MarketingBottomCta,
  SingleColumnFaqSection,
  StarryBackdrop,
  type FaqItem,
} from "@/components/marketing/primitives/MarketingPrimitives";

const HOLD_STEPS = [
  {
    id: 0,
    title: "1. Hold",
    desc: "Activate Talk with your keyboard shortcut from any text box or composer.",
    raw: "Listening… hold shortcut while speaking",
    clean: "Can we meet at 6?",
    reply: "Totally, I'll be there around 6",
  },
  {
    id: 1,
    title: "2. Talk",
    desc: "Speak naturally at full conversational speed — filler words and false starts are cleaned automatically.",
    raw: '"uh yeah the report is almost done"',
    clean: "Yes, the report is almost done",
    reply: "Also did we finish the report?",
  },
  {
    id: 2,
    title: "Done",
    desc: "Release the key and polished, punctuated text drops straight where your cursor is.",
    raw: "Inserted cleanly in 0.4s",
    clean: "Yes, the report is almost done — I'll share the final link before 5 PM.",
    reply: "Awesome, thanks!",
  },
];

const TALK_FAQS: FaqItem[] = [
  {
    question: "What is Fireflies Talk?",
    answer:
      "Fireflies Talk is a voice-to-text dictation experience designed to turn natural speech into clean, formatted text inside emails, chat threads, docs, and AI prompts.",
  },
  {
    question: "Is Fireflies Talk free?",
    answer:
      "Yes — inside this local Fireflies reconstruction workspace, voice-driven workflows and transcript imports are included on the Free Plan with no payment required.",
  },
  {
    question: "Which apps does Fireflies Talk work in?",
    answer:
      "The reference design targets desktop and mobile workflows across Slack, Gmail, Docs, and AI tools. In this web application, you can test voice & transcript workflows directly in the workspace.",
  },
  {
    question: "How do I use Fireflies Talk?",
    answer:
      "Hold the activation shortcut, speak naturally, and release. Spoken filler words are cleaned into crisp sentences placed at your cursor.",
  },
  {
    question: "Do I need a microphone to use Fireflies Talk?",
    answer:
      "Any built-in laptop or headset microphone works for voice capture; you can also import audio transcripts directly inside the Meetings Import workflow.",
  },
  {
    question: "Which languages does Fireflies Talk support?",
    answer:
      "You can configure your preferred workspace language inside Settings or the onboarding checklist.",
  },
  {
    question: "Is Fireflies Talk safe / secure to use?",
    answer:
      "This workspace keeps your transcripts and settings inside your local SQLite database with backend-only AI credentials and zero browser-exposed secrets.",
  },
  {
    question: "Does Fireflies Talk work on my phone?",
    answer:
      "The responsive mobile web workspace works on phone browsers; native iOS and Android binaries are represented as preview states in this web reconstruction.",
  },
  {
    question: "Why does my phone ask for Full Access or Accessibility?",
    answer:
      "On native mobile OS keyboards, OS-level microphone and text-insertion permissions are required for system-wide dictation.",
  },
];

export default function FirefliesTalkPage() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Deep Starry Purple + Sunset Floating Dictation Stage) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#09041C] via-[#120933] to-[#0C0624] px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Talk
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Talk instead of type. Fireflies Talk turns what you say into clean text anywhere you
                work. Included on every plan across desktop and mobile web previews.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/meetings/import"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Try Fireflies Talk
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={openRequestDemo}
                  className="rounded-lg border border-white/15 bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  Request Demo
                </button>
              </div>

              {/* Honest Platform Availability Badges */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-[11px] text-white/70">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5">
                  <Monitor className="h-3.5 w-3.5 text-[#A78BFA]" />
                  Desktop Web Preview
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-[#A78BFA]" />
                  Mobile Web Responsive
                </span>
              </div>

              {/* Hero Product Artwork: Sunset Desktop + Floating Slack Dictation Window + Dock */}
              <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#233978] via-[#664A86] to-[#B06978] p-5 shadow-2xl sm:p-8">
                {/* Floating waveform pill */}
                <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#140F29]/90 px-3.5 py-1.5 text-[11px] text-white shadow-lg">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#A78BFA]" />
                  <Mic className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span className="flex items-center gap-0.5">
                    {[10, 18, 12, 22, 14, 19, 11].map((h, i) => (
                      <span
                        key={i}
                        className="w-0.5 rounded-full bg-[#A78BFA]"
                        style={{ height: `${h * 0.65}px` }}
                      />
                    ))}
                  </span>
                  <span className="text-white/80">Dictating cleanly…</span>
                </div>

                {/* Floating Dark Messaging Window */}
                <div className="mx-auto max-w-xl rounded-xl border border-white/15 bg-[#191124]/95 text-left shadow-2xl backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="text-xs font-semibold text-white/90">#marketing</span>
                    <span className="text-[10px] text-white/45">Fireflies Talk active</span>
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500/25 text-[11px] font-bold text-amber-200">
                        J
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Jane <span className="ml-1 font-normal text-white/40">10:42 AM</span>
                        </p>
                        <p className="mt-0.5 text-xs text-white/75">
                          Hey team, can we sync up around 4 for website redesign?
                        </p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#7045EA]/40 bg-black/45 px-3 py-2.5 text-xs text-white/90">
                      Sounds great — I&apos;ll share the updated hero copy right before 4 PM.
                      <span className="ml-1 inline-block h-3.5 w-0.5 animate-pulse bg-[#A78BFA] align-middle" />
                    </div>
                  </div>
                </div>

                {/* Stylized Desktop Dock */}
                <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-black/45 px-3 py-2 backdrop-blur-md">
                  {[
                    { label: "FF", bg: "bg-[#7045EA]" },
                    { label: "SL", bg: "bg-emerald-600" },
                    { label: "GM", bg: "bg-rose-600" },
                    { label: "NT", bg: "bg-zinc-700" },
                    { label: "LN", bg: "bg-indigo-600" },
                    { label: "CL", bg: "bg-amber-600" },
                  ].map((app) => (
                    <span
                      key={app.label}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold text-white shadow ${app.bg}`}
                    >
                      {app.label}
                    </span>
                  ))}
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="WORKS ACROSS YOUR WORKFLOW · LOCAL FULL-STACK DEMO"
                items={[
                  "Slack & Team Chat",
                  "Gmail & Outlook",
                  "Docs & Notes",
                  "AskFred AI Prompts",
                ]}
              />
            </div>
          </section>

          {/* 2. HOLD A KEY. TALK (Interactive 2-column split) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Hold A Key. Talk
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  Clean text appears right where your cursor is.
                </p>
                <div className="mt-5">
                  <Link
                    href="/meetings/import"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                  >
                    Try Fireflies Talk
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-8 divide-y divide-white/10 border-t border-white/10">
                  {HOLD_STEPS.map((step) => {
                    const isOpen = activeStep === step.id;
                    return (
                      <div key={step.id}>
                        <button
                          type="button"
                          onClick={() => setActiveStep(step.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-white transition-colors hover:text-[#C4B5FD]"
                        >
                          <span>{step.title}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-white/50 transition-transform ${
                              isOpen ? "rotate-180 text-[#A78BFA]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-3.5 text-xs leading-relaxed text-white/65">
                            {step.desc}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Interactive Dictation Bubble Stage */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-white/10 bg-[#0E0E11] p-6 sm:p-8">
                  <div className="space-y-3">
                    <div className="max-w-[75%] rounded-2xl rounded-bl-sm bg-[#1F1F24] px-4 py-2.5 text-xs text-white/90">
                      Can we meet at 6?
                    </div>
                    <div className="ml-auto max-w-[75%] rounded-2xl rounded-br-sm bg-[#2563EB] px-4 py-2.5 text-xs text-white">
                      Totally, I&apos;ll be there around 6
                    </div>
                    <div className="max-w-[75%] rounded-2xl rounded-bl-sm bg-[#1F1F24] px-4 py-2.5 text-xs text-white/90">
                      Also did we finish the report?
                    </div>
                    <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-[#2563EB] px-4 py-2.5 text-xs text-white shadow-lg shadow-blue-950/40">
                      {HOLD_STEPS[activeStep]?.clean}
                    </div>
                  </div>

                  <div className="mt-8 border-t border-white/10 pt-5 text-center">
                    <p className="text-xs italic text-white/55">{HOLD_STEPS[activeStep]?.raw}</p>
                    <div className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7045EA]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A78BFA]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7045EA]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. THINGS YOU NEVER NEED TO TYPE AGAIN (Cosmic Starry Banner) */}
          <section className="px-4 py-8 sm:px-6 lg:px-8">
            <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1A1042] via-[#130D33] to-[#090814] px-6 py-16 text-center sm:px-10">
              <StarryBackdrop />
              <div className="relative">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Things You Never Need To Type Again.
                </h2>
                <p className="mt-2.5 text-sm text-white/65">
                  If you can say it, Fireflies Talk can write it.
                </p>

                <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      icon: <Mail className="h-4 w-4 text-[#C4B5FD]" />,
                      title: '"Send a follow-up."',
                      body: "Turn the thought into an email without typing it out.",
                    },
                    {
                      icon: <MessageSquare className="h-4 w-4 text-[#C4B5FD]" />,
                      title: '"Reply in Slack."',
                      body: "Say the reply. Talk types it right where your cursor is.",
                    },
                    {
                      icon: <PenLine className="h-4 w-4 text-[#C4B5FD]" />,
                      title: '"Write this down."',
                      body: "Get the thought into a doc before you lose it.",
                    },
                    {
                      icon: <Sparkles className="h-4 w-4 text-[#C4B5FD]" />,
                      title: '"AskFred…"',
                      body: "Say the detailed prompt instead of typing a giant paragraph.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/10 bg-black/35 p-5 backdrop-blur-sm"
                    >
                      {item.icon}
                      <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/65">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. SAY A NAME. TALK TAGS THEM. */}
          <section className="bg-[#0B0B0D] px-4 py-20 text-center sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Say A Name. Talk Tags Them.
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-white/65">
                Dictate in Slack and Talk turns teammate names into @mentions. No scrolling for the
                right person, no typing the @.
              </p>
              <div className="mt-6">
                <Link
                  href="/slack-assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                >
                  Try Fireflies Talk
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-white/10 bg-[#121216] p-5 text-left">
                <div className="flex items-center gap-2 text-[11px] text-white/45">
                  <AtSign className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>Spoken: &quot;Hey Sarah and Marcus, let&apos;s ship the Q3 recap today.&quot;</span>
                </div>
                <div className="mt-3 rounded-lg border border-white/10 bg-black/60 px-4 py-3 text-sm text-white/90">
                  Hey <span className="rounded bg-[#7045EA]/30 px-1.5 py-0.5 text-[#C4B5FD]">@Sarah</span>{" "}
                  and <span className="rounded bg-[#7045EA]/30 px-1.5 py-0.5 text-[#C4B5FD]">@Marcus</span>,
                  let&apos;s ship the Q3 recap today.
                </div>
              </div>
            </div>
          </section>

          {/* 5. ONE LESS SUBSCRIPTION */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                One Less Subscription
              </h2>
              <p className="mt-2.5 text-sm text-white/65">
                Dictation workflows designed to live right alongside your Fireflies workspace.
              </p>
              <div className="mt-6">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E35D4]"
                >
                  Try Fireflies Talk
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                {[
                  {
                    icon: <Keyboard className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Talk instead of type",
                    body: "Speak wherever you normally write across messages, emails, and notes.",
                  },
                  {
                    icon: <CheckCircle2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Already Part of Fireflies",
                    body: "No separate dictation subscription or disconnected tool to maintain.",
                  },
                  {
                    icon: <Globe className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Multilingual Workspace Ready",
                    body: "Configure your preferred language inside your workspace preferences.",
                  },
                ].map((col) => (
                  <div
                    key={col.title}
                    className="rounded-xl border border-white/10 bg-[#0D0D10] p-6"
                  >
                    {col.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{col.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/60">{col.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. YOU TALK 3X FASTER THAN YOU TYPE */}
          <section className="bg-[#0B0B0D] px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                You Talk 3x Faster Than You Type
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-white/65">
                Most people type around 45 words a minute and speak around 150. That time adds up
                across every email, Slack reply, and doc.
              </p>

              <div className="mx-auto mt-10 max-w-xl space-y-4 rounded-2xl border border-white/10 bg-[#111115] p-6 text-left">
                <div>
                  <div className="flex justify-between text-xs text-white/60">
                    <span>Average Typing Speed</span>
                    <span>~45 WPM</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full rounded-full bg-white/10">
                    <div className="h-2.5 w-[30%] rounded-full bg-white/35" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-white">
                    <span>Natural Speaking Speed (Fireflies Talk)</span>
                    <span className="text-[#A78BFA]">~150 WPM</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full rounded-full bg-white/10">
                    <div className="h-2.5 w-[92%] rounded-full bg-gradient-to-r from-[#7045EA] to-[#A78BFA]" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7. PRIVATE AND IN YOUR CONTROL */}
          <section className="bg-[#0B0B0D] px-4 pb-20 pt-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl border-t border-white/10 pt-16 text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Private And In Your Control
              </h2>
              <p className="mt-2.5 text-sm text-white/65">
                Your dictations stay inside your workspace session with transparent controls.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    icon: <Lock className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Privacy-First Storage",
                    body: "Transcripts and notes stay inside your local SQLite workspace database.",
                  },
                  {
                    icon: <ShieldCheck className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Strict Secret Isolation",
                    body: "AI provider keys live exclusively on the backend — never in browser JS.",
                  },
                  {
                    icon: <CheckCircle2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Responsible AI Controls",
                    body: "Explicit user confirmation required before any assistant action writes data.",
                  },
                  {
                    icon: <Mic className="h-4 w-4 text-[#A78BFA]" />,
                    title: "No AI Training",
                    body: "Your workspace notes and dictations are never used to train external models.",
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-white/10 bg-black/50 p-5">
                    {item.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. FAQ (9 items) */}
          <SingleColumnFaqSection items={TALK_FAQS} />

          {/* 9. BOTTOM CTA */}
          <MarketingBottomCta
            title="You Already Know What You Want To Say. Skip The Typing Part."
            primaryLabel="Try Fireflies Talk"
            primaryHref="/meetings/import"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="dark-card"
          />
        </>
      )}
    </MarketingShell>
  );
}
