"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Plus, Minus, ShieldCheck, Server, KeyRound, EyeOff } from "lucide-react";

/**
 * Subtle CSS starry-sky texture overlay used across dark cosmic heroes and banners.
 * Pure CSS radial-gradient dots — zero heavy assets and zero layout shift.
 */
export function StarryBackdrop({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-60 ${className}`}
      style={{
        backgroundImage: [
          "radial-gradient(1px 1px at 12% 18%, rgba(255,255,255,0.65), transparent)",
          "radial-gradient(1.2px 1.2px at 28% 42%, rgba(255,255,255,0.5), transparent)",
          "radial-gradient(1px 1px at 44% 16%, rgba(196,181,253,0.7), transparent)",
          "radial-gradient(1.5px 1.5px at 67% 28%, rgba(255,255,255,0.6), transparent)",
          "radial-gradient(1px 1px at 82% 14%, rgba(255,255,255,0.55), transparent)",
          "radial-gradient(1.2px 1.2px at 91% 48%, rgba(196,181,253,0.5), transparent)",
          "radial-gradient(1px 1px at 18% 72%, rgba(255,255,255,0.45), transparent)",
          "radial-gradient(1.2px 1.2px at 56% 66%, rgba(255,255,255,0.45), transparent)",
          "radial-gradient(1px 1px at 76% 78%, rgba(196,181,253,0.45), transparent)",
        ].join(", "),
      }}
    />
  );
}

/**
 * Truthful capability strip occupying the exact visual slot of the reference proof strip.
 * Avoids fabricated company counts or third-party endorsements while preserving visual cadence.
 */
export function CapabilityTrustStrip({
  eyebrow = "BUILT FOR MODERN WORKFLOWS · LOCAL FULL-STACK DEMO",
  items = [
    "Zoom · Google Meet · Teams",
    "Slack · Gmail · Outlook",
    "HubSpot · Salesforce · Linear",
    "Groq AI · SQLite FTS5",
  ],
  className = "",
}: {
  eyebrow?: string;
  items?: string[];
  className?: string;
}) {
  return (
    <div className={`mx-auto mt-14 max-w-4xl border-t border-white/10 pt-8 text-center ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
        {eyebrow}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map((item) => (
          <div
            key={item}
            className="flex items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-xs font-medium tracking-wide text-white/75"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Signature dark emerald radial-glow Enterprise Security band (matches Doc1 images 1, 4, 5, 6).
 * Presents honest architecture-level privacy & security controls without false certifications.
 */
export function DarkEmeraldSecuritySection({
  title = "Enterprise-Grade Security",
  subtitle = "Designed with privacy-first architecture, local SQLite isolation, and strict backend-only credential boundaries.",
  variant = "emerald",
}: {
  title?: string;
  subtitle?: string;
  variant?: "emerald" | "matte";
}) {
  const pillars = [
    {
      icon: <ShieldCheck className="h-4 w-4 text-emerald-300" />,
      title: "Responsible AI Controls",
      body: "Backend-only AI provider credentials with strict allow-listed tool execution and explicit confirmation before write actions.",
    },
    {
      icon: <Lock className="h-4 w-4 text-emerald-300" />,
      title: "Access & Session Isolation",
      body: "Parameterized SQLAlchemy queries, foreign-key enforcement, and clean separation between public marketing and workspace data.",
    },
    {
      icon: <EyeOff className="h-4 w-4 text-emerald-300" />,
      title: "Zero Model Training on Demo Data",
      body: "Workspace transcripts and notes stay inside your local SQLite database. No browser-exposed API secrets or hidden trackers.",
    },
    {
      icon: <Server className="h-4 w-4 text-emerald-300" />,
      title: "Workspace Governance Ready",
      body: "Structured audit trails, configurable retention preferences, and reference enterprise controls modeled for team deployments.",
    },
  ];

  return (
    <section
      id="security"
      className="relative overflow-hidden bg-[#060807] px-4 py-20 sm:px-6 lg:px-8"
    >
      {variant === "emerald" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 65% at 50% 60%, rgba(16, 118, 92, 0.34) 0%, rgba(12, 66, 54, 0.16) 45%, rgba(6, 8, 7, 0) 80%)",
          }}
        />
      )}
      <div className="relative mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70">{subtitle}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-xl border border-white/[0.08] bg-black/35 p-5 backdrop-blur-sm"
            >
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-500/10">
                {pillar.icon}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-white">{pillar.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">{pillar.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-[11px] text-white/40">
          Reference security architecture for this local demonstration workspace — external compliance certifications are not claimed.
        </p>
      </div>
    </section>
  );
}

/**
 * Light-mode 6-pillar Enterprise Security section used on Sales & Marketing Solutions (Doc1 images 7 & 8).
 */
export function LightSecurityGridSection() {
  const pillars = [
    {
      icon: <ShieldCheck className="h-4 w-4 text-[#7045EA]" />,
      title: "Security-First Architecture",
      body: "Strict backend/frontend separation, parameterized ORM queries, and server-side validation across every API endpoint.",
    },
    {
      icon: <KeyRound className="h-4 w-4 text-indigo-600" />,
      title: "Responsible AI Governance",
      body: "Allow-listed AI tool calls with explicit user confirmation before creating tasks or modifying persisted records.",
    },
    {
      icon: <Lock className="h-4 w-4 text-sky-600" />,
      title: "Configurable Workspace Privacy",
      body: "Granular meeting auto-join preferences, channel visibility controls, and private workspace storage defaults.",
    },
    {
      icon: <EyeOff className="h-4 w-4 text-emerald-600" />,
      title: "No AI Training on Your Content",
      body: "Transcripts, summaries, and action items remain under your workspace control inside your local SQLite store.",
    },
    {
      icon: <Server className="h-4 w-4 text-violet-600" />,
      title: "Dedicated Local Persistence",
      body: "WAL-enabled SQLite database with FTS5 full-text indexing and Alembic schema migrations for reliable state.",
    },
    {
      icon: <CheckCircle2 className="h-4 w-4 text-blue-600" />,
      title: "Transparent Data Ownership",
      body: "Import, edit, export, or delete any meeting, transcript segment, or task at any time with immediate persistence.",
    },
  ];

  return (
    <section id="security" className="bg-white px-4 py-20 text-[#111827] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              Enterprise-Grade <span className="text-[#7045EA]">Security</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Built with clean architectural boundaries, backend-only secrets, and full workspace data ownership.
            </p>
          </div>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E35D4]"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="space-y-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-[#F5F3FF]">
                {pillar.icon}
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">{pillar.title}</h3>
              <p className="text-xs leading-relaxed text-[#6B7280]">{pillar.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-[11px] text-[#9CA3AF]">
          Note: Local demonstration application — external compliance certifications (SOC 2, ISO, HIPAA) are not claimed.
        </p>
      </div>
    </section>
  );
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Centered single-column dark FAQ accordion (used on Slack, Talk, Clips, Email Assistant).
 */
export function SingleColumnFaqSection({
  title = "Frequently Asked Questions",
  items,
}: {
  title?: string;
  items: FaqItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-black px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {title}
        </h2>
        <div className="mt-10 divide-y divide-white/10 border-b border-t border-white/10">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-white/90 transition-colors hover:text-white"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <Minus className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0 text-white/50" />
                  )}
                </button>
                {isOpen && (
                  <p className="pb-4 text-xs leading-relaxed text-white/65">{item.answer}</p>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-center text-xs text-white/45">
          Have more questions? Explore the interactive workspace or open AskFred inside the app.
        </p>
      </div>
    </section>
  );
}

/**
 * Two-column split dark FAQ (used on Scheduler — Doc1 image 4).
 */
export function TwoColumnFaqSplit({
  title = "Questions? We Have Answers.",
  subtitle = "Explore how Fireflies Scheduler works inside your workspace.",
  items,
}: {
  title?: string;
  subtitle?: string;
  items: FaqItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#0B0B0D] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-white/55">{subtitle}</p>
        </div>
        <div className="divide-y divide-white/10 border-b border-t border-white/10 lg:col-span-8">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-white/90 transition-colors hover:text-white"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <Minus className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0 text-white/50" />
                  )}
                </button>
                {isOpen && (
                  <p className="pb-4 text-xs leading-relaxed text-white/65">{item.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Reusable bottom CTA supporting the three distinct reference finishes seen across Doc1.docx:
 * - "dark-card" (Slack, Personal Assistant, Email Assistant)
 * - "purple-blue-gradient" (Homepage, Scheduler)
 * - "deep-starry-purple" (Sales, Marketing)
 */
export function MarketingBottomCta({
  title,
  subtitle,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  onSecondaryClick,
  variant = "dark-card",
  children,
}: {
  title: string;
  subtitle?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
  variant?: "dark-card" | "purple-blue-gradient" | "deep-starry-purple";
  children?: ReactNode;
}) {
  if (variant === "deep-starry-purple") {
    return (
      <section className="relative overflow-hidden bg-gradient-to-b from-[#130A30] via-[#170C3B] to-[#090517] px-4 py-20 text-center sm:px-6 lg:px-8">
        <StarryBackdrop />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75">
              {subtitle}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            {primaryLabel && primaryHref && (
              <Link
                href={primaryHref}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
              >
                {primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {secondaryLabel && onSecondaryClick && (
              <button
                type="button"
                onClick={onSecondaryClick}
                className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                {secondaryLabel}
              </button>
            )}
          </div>
          {children}
        </div>
      </section>
    );
  }

  const cardSurface =
    variant === "purple-blue-gradient"
      ? "bg-gradient-to-b from-[#2A0E3F] via-[#2C246B] to-[#1D3599]"
      : "border border-white/10 bg-gradient-to-br from-[#121216] via-[#171522] to-[#0C0C0E]";

  return (
    <section className="bg-black px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className={`relative overflow-hidden rounded-3xl px-6 py-14 text-center shadow-2xl sm:py-16 ${cardSurface}`}>
          <StarryBackdrop className="opacity-45" />
          <div className="relative">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75">
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                {primaryLabel && primaryHref && (
                  <Link
                    href={primaryHref}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition-colors hover:bg-[#5E35D4]"
                  >
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {secondaryLabel && onSecondaryClick && (
                  <button
                    type="button"
                    onClick={onSecondaryClick}
                    className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    {secondaryLabel}
                  </button>
                )}
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
