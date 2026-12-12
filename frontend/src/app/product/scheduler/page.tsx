"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Calendar,
  CalendarClock,
  Clock,
  Code2,
  FileText,
  Link2,
  MessageSquare,
  Mic,
  Phone,
  PhoneOff,
  Share2,
  SlidersHorizontal,
  Video,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import {
  CapabilityTrustStrip,
  DarkEmeraldSecuritySection,
  MarketingBottomCta,
  StarryBackdrop,
  TwoColumnFaqSplit,
  type FaqItem,
} from "@/components/marketing/primitives/MarketingPrimitives";

const SCHEDULE_PROMPTS = [
  {
    id: "hours",
    title: "Set Your Hours",
    prompt: '"No calls before 10 AM, and give me 15 minutes between meetings."',
    reply: "Updated availability: 10:00 AM–5:30 PM with 15-minute buffers enabled.",
  },
  {
    id: "block",
    title: "Block Off Time",
    prompt: '"I\'m traveling next Friday. Block off my calendar after 2 PM."',
    reply: "Blocked Friday 2:00 PM–6:00 PM across all active booking links.",
  },
  {
    id: "rules",
    title: "Set Booking Rules",
    prompt: '"Create a 30-minute link for client calls, Tuesdays & Thursdays only."',
    reply: "Created fireflies.ai/client-call (30 mins · Tue/Thu · Google Meet).",
  },
  {
    id: "reschedule",
    title: "Reschedule Meetings",
    prompt: '"Move my 3 PM to tomorrow and let them know why."',
    reply: "Prepared reschedule proposal for tomorrow 3:00 PM — ready for confirmation.",
  },
];

const SCHEDULER_FAQS: FaqItem[] = [
  {
    question: "What is Fireflies.ai Scheduler?",
    answer:
      "Fireflies Scheduler gives you free booking links backed by Fred, so guests pick a time and Fred prepares Meeting Prep, notes, and follow-ups automatically.",
  },
  {
    question: "Is Fireflies.ai Scheduler free?",
    answer:
      "Yes — you can configure booking links, availability windows, and meeting types right inside our workspace at /scheduler on the Free Plan.",
  },
  {
    question: "How do I create a booking link?",
    answer:
      "Open /scheduler inside the app, choose your handle and working hours, and save. Your booking configuration persists in SQLite.",
  },
  {
    question: "Can AI manage my calendar for me?",
    answer:
      "AskFred can help organize schedules, summarize upcoming calls, and create follow-up tasks from your meetings.",
  },
  {
    question: "Which calendars does Fireflies.ai Scheduler work with?",
    answer:
      "The reference design targets Google Calendar, Outlook, Zoom, Google Meet, and Teams workflows.",
  },
  {
    question: "Can my team share one booking link?",
    answer:
      "Team round-robin and collective booking patterns are supported in the scheduler workflow design.",
  },
  {
    question: "Can I set buffers, minimum notice and booking limits?",
    answer:
      "Yes — configurable buffers, working hours, and meeting durations can be edited directly in /scheduler.",
  },
  {
    question: "When can I get Fireflies.ai Scheduler?",
    answer:
      "You can try the interactive Scheduler setup inside this workspace right now at /scheduler.",
  },
];

export default function SchedulerProductPage() {
  const [slug, setSlug] = useState("alex");
  const [activePrompt, setActivePrompt] = useState(SCHEDULE_PROMPTS[0]!.id);
  const [selectedSlot, setSelectedSlot] = useState("04:00 PM");

  const currentPrompt =
    SCHEDULE_PROMPTS.find((p) => p.id === activePrompt) ?? SCHEDULE_PROMPTS[0]!;

  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          {/* 1. HERO (Starry Royal-Blue Gradient + Centered Booking-Link Card) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#171E5C] via-[#1B2B7E] to-black px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32">
            <StarryBackdrop />
            <div className="relative mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Fireflies Scheduler
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Free booking links, set up by Fred. Share one link, let people pick a time, and let
                your AI teammate handle prep and follow-ups.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/scheduler"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
                >
                  Get Your Free Booking Link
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

              {/* Hero Booking-Link Preview Card */}
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-white/15 bg-black/80 p-6 shadow-2xl sm:p-8">
                <div className="mx-auto max-w-sm rounded-2xl border border-white/10 bg-[#121216] p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#7045EA] to-pink-500 text-sm font-bold text-white">
                    K
                  </div>
                  <h2 className="mt-3 text-base font-semibold text-white">Krish</h2>
                  <p className="mt-1 text-xs text-white/55">
                    Pick a meeting type to see available times
                  </p>
                  <div className="mt-5 space-y-2.5 text-left">
                    <Link
                      href="/scheduler"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1A1A20] px-4 py-3 transition-colors hover:border-[#7045EA]/60"
                    >
                      <div className="flex items-center gap-3">
                        <Video className="h-4 w-4 text-amber-400" />
                        <div>
                          <p className="text-xs font-semibold text-white">Meet with Krish</p>
                          <p className="text-[11px] text-white/50">30 mins · Google Meet</p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-white/40" />
                    </Link>
                    <Link
                      href="/scheduler"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1A1A20] px-4 py-3 transition-colors hover:border-[#7045EA]/60"
                    >
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-sky-400" />
                        <div>
                          <p className="text-xs font-semibold text-white">1:1 Sync</p>
                          <p className="text-[11px] text-white/50">15 mins · Google Meet</p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-white/40" />
                    </Link>
                  </div>
                </div>
              </div>

              <CapabilityTrustStrip
                eyebrow="SCHEDULING BUILT INTO YOUR WORKSPACE · LOCAL DEMO"
                items={[
                  "Google Calendar & Outlook",
                  "Zoom · Meet · Teams",
                  "Meeting Prep Auto-Ready",
                  "Persisted in SQLite",
                ]}
              />
            </div>
          </section>

          {/* 2. BOOK MEETINGS WITHOUT THE BACK AND FORTH */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Book Meetings Without the Back and Forth
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Share one link. People pick a time, and the invite goes out right away.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-white/10 bg-[#0A0A0D] p-6 lg:grid-cols-12 lg:p-8">
                {/* Left Gradient Interactive Booking Link Card */}
                <div className="flex flex-col justify-center rounded-xl bg-gradient-to-b from-[#253EA7] via-[#3A2F8A] to-[#26123B] p-6 sm:p-8 lg:col-span-6">
                  <label htmlFor="booking-slug" className="text-xs font-medium text-white/80">
                    Booking Link
                  </label>
                  <div className="mt-2 flex items-center rounded-xl border border-white/20 bg-black/75 px-3.5 py-2.5 text-sm">
                    <span className="text-white/50">fireflies.ai/@</span>
                    <input
                      id="booking-slug"
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.replace(/\s+/g, "").toLowerCase())}
                      className="ml-1 w-full bg-transparent text-white focus:outline-none"
                    />
                  </div>
                  <Link
                    href="/scheduler"
                    className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                  >
                    Configure in Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Right 4 Stacked Features */}
                <div className="space-y-5 lg:col-span-6">
                  {[
                    {
                      title: "Free Booking Link",
                      body: "Get your own link at fireflies.ai/@yourname to share with anyone.",
                    },
                    {
                      title: "Quick Setup",
                      body: "Fred learns your working hours and patterns so your first link is live in seconds.",
                    },
                    {
                      title: "Google, Outlook, Zoom, and Teams",
                      body: "Add Zoom, Google Meet, or Teams meeting links automatically.",
                    },
                    {
                      title: "Team Booking Links",
                      body: "Use round-robin links to rotate meeting hosts, or collective links for group availability.",
                    },
                  ].map((item) => (
                    <div key={item.title}>
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/60">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. TELL FRED HOW YOU LIKE TO SCHEDULE */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Tell Fred How You Like To Schedule
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                Fred, your AI teammate from Fireflies, manages your calendar preferences. Just tell
                him what you want in AskFred or Slack.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {SCHEDULE_PROMPTS.map((item) => {
                  const active = item.id === activePrompt;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePrompt(item.id)}
                      className={`border-t-2 pt-4 text-left transition-colors ${
                        active ? "border-[#7045EA]" : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/55">{item.prompt}</p>
                    </button>
                  );
                })}
              </div>

              {/* AskFred Scheduling Composer Preview */}
              <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-white/10 bg-[#101014] p-6 text-left">
                <div className="rounded-xl border border-white/10 bg-[#16161C] p-4">
                  <p className="text-sm text-white/90">{currentPrompt.prompt}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-white/45">
                    <span>AskFred Scheduler Command</span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7045EA] text-white">
                      <Mic className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-emerald-300">✓ {currentPrompt.reply}</p>
              </div>
            </div>
          </section>

          {/* 4. YOUR BOOKING PAGE COMES WITH AN ASSISTANT (Chat + Call) */}
          <section className="bg-[#0B0B0E] px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Your Booking Page Comes With an Assistant
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/65">
                People on your booking page can chat with Fred or preview a voice booking flow to
                find the best time to meet.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 text-left md:grid-cols-2">
                {/* Chat Card */}
                <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <MessageSquare className="h-4 w-4 text-[#A78BFA]" />
                    Chat
                  </div>
                  <p className="mt-1 text-xs text-white/55">
                    Guests can ask &quot;When&apos;s a good time?&quot; and pick a slot in a few
                    messages.
                  </p>
                  <div className="mt-5 space-y-3 rounded-xl border border-white/[0.06] bg-black/50 p-4">
                    <div className="ml-auto w-fit rounded-xl bg-[#7045EA]/30 px-3 py-2 text-xs text-white">
                      Is Sam available on Friday?
                    </div>
                    <div className="text-xs text-white/80">
                      Yes, Sam has a few slots available on Friday:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["01:30 PM", "04:00 PM", "05:00 PM"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selectedSlot === slot
                              ? "border-[#7045EA] bg-[#7045EA]/25 text-white"
                              : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Call Card */}
                <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Phone className="h-4 w-4 text-[#A78BFA]" />
                    Call
                  </div>
                  <p className="mt-1 text-xs text-white/55">
                    Prefer a call? Fred picks up and books the meeting while they&apos;re on the
                    line.
                  </p>
                  <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/50 p-4 text-center">
                    <p className="text-xs font-semibold text-white">
                      Tuesday, Dec 8 at 10:30 AM · 30 mins
                    </p>
                    <Link
                      href="/scheduler"
                      className="mt-3 block w-full rounded-lg bg-[#7045EA] py-2 text-xs font-semibold text-white hover:bg-[#5E35D4]"
                    >
                      Confirm booking
                    </Link>
                    <div className="mt-4 flex items-center justify-between rounded-full border border-white/10 bg-[#16161C] px-4 py-2">
                      <span className="text-[11px] text-[#C4B5FD]">Voice Agent Active</span>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white">
                        <PhoneOff className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. BUILT AROUND HOW YOU WORK (6-Item 3x2 Grid) */}
          <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Built Around How You Work
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Everything you need to set up your bookings, your way.
              </p>

              <div className="mt-12 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    icon: <Link2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Custom Availability Links",
                    body: "Pick specific days and times, then share a temporary link or paste slots straight into emails.",
                  },
                  {
                    icon: <Code2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Website Embed",
                    body: "Add your booking page to any site as an inline embed or a floating pop-up.",
                  },
                  {
                    icon: <FileText className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Custom Booking Forms",
                    body: "Ask guests your own questions and get the answers in the confirmation email.",
                  },
                  {
                    icon: <CalendarClock className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Multi-Calendar",
                    body: "Check multiple calendars for conflicts and decide where new bookings land.",
                  },
                  {
                    icon: <Bell className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Guest Reminders",
                    body: "Send guests an email reminder anywhere from 5 minutes to 2 hours before the meeting.",
                  },
                  {
                    icon: <Share2 className="h-4 w-4 text-[#A78BFA]" />,
                    title: "Share From Anywhere",
                    body: "Grab your booking link quickly from your workspace header or mobile web.",
                  },
                ].map((f) => (
                  <div key={f.title} className="rounded-xl border border-white/10 bg-[#0D0D11] p-5">
                    {f.icon}
                    <h3 className="mt-3 text-sm font-semibold text-white">{f.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{f.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. FRED HANDLES WHAT COMES NEXT (3 Cards) */}
          <section className="bg-[#0B0B0E] px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Fred Handles What Comes Next
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Once the meeting is on the calendar, Fred takes it from there.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    icon: <Clock className="h-4 w-4 text-amber-400" />,
                    cardTitle: "Krish <> Acme",
                    cardSub: "Nov 5 · 10:00 AM",
                    bullets: ["Sales-to-dispatch handoffs", "What worked in Q3 rollout"],
                    footerTitle: "Meeting Prep",
                    footerDesc: "Your past conversations and open action items before you join.",
                  },
                  {
                    icon: <SlidersHorizontal className="h-4 w-4 text-[#A78BFA]" />,
                    cardTitle: "Marketing Sync",
                    cardSub: "Nov 10 · 11:00 AM",
                    bullets: ["Q4 Campaigns creative direction", "Ad Creatives due Monday"],
                    footerTitle: "Notes and Follow-Ups",
                    footerDesc: "Fred takes the notes and helps with the work afterward.",
                  },
                  {
                    icon: <Calendar className="h-4 w-4 text-emerald-400" />,
                    cardTitle: "Daily Brief",
                    cardSub: "Nov 11 · Morning Digest",
                    bullets: ["Webhook retry logic review", "Enterprise rollout check-in"],
                    footerTitle: "Daily Briefs",
                    footerDesc: "Start each day knowing what's on your calendar and needs attention.",
                  },
                ].map((c) => (
                  <div
                    key={c.footerTitle}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-5"
                  >
                    <div className="rounded-xl border border-white/[0.06] bg-black/50 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-white">{c.cardTitle}</p>
                        {c.icon}
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/45">{c.cardSub}</p>
                      <ul className="mt-3 space-y-1.5 text-[11px] text-white/70">
                        {c.bullets.map((b) => (
                          <li key={b}>✓ {b}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-5">
                      <h3 className="text-sm font-semibold text-white">{c.footerTitle}</h3>
                      <p className="mt-1 text-xs text-white/55">{c.footerDesc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. ENTERPRISE-GRADE SECURITY */}
          <DarkEmeraldSecuritySection />

          {/* 8. TWO-COLUMN FAQ SPLIT */}
          <TwoColumnFaqSplit items={SCHEDULER_FAQS} />

          {/* 9. GRADIENT CTA */}
          <MarketingBottomCta
            title="Get Your Free Booking Link"
            subtitle="Share one link, and Fred takes care of the rest."
            primaryLabel="Get Your Free Booking Link"
            primaryHref="/scheduler"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="purple-blue-gradient"
          />
        </>
      )}
    </MarketingShell>
  );
}
