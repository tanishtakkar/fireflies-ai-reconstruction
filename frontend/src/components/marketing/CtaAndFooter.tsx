"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";

interface CtaAndFooterProps {
  onRequestDemo: () => void;
}

const FOOTER_COLUMNS = {
  Product: [
    "Features",
    "Notetaker",
    "Fireflies Talk",
    "AI Assistant",
    "Personal Assistant",
    "Daily Brief",
    "Email Assistant",
    "Live Assist",
    "Voice Agents",
    "Slack Assistant",
    "Conversation intelligence",
    "Chrome Extension",
    "AI Skills Store",
    "API",
    "Pricing",
    "Security",
    "Trust Center",
  ],
  "Use Cases": [
    "Sales",
    "Recruiting",
    "Marketing",
    "Product & User Research",
    "Collaboration",
    "Engineering",
    "Venture Capital",
    "Healthcare",
    "Podcasting",
    "Real Estate",
  ],
  Integrations: [
    "All integrations",
    "Video conferencing",
    "Audio recording",
    "CRM",
    "Dialers",
    "Collaboration",
    "Storage",
  ],
  Company: ["About", "Careers", "Partnership", "HIPAA", "Terms of Service", "Privacy Policy"],
  Learn: [
    "Guide | Help center",
    "Fireflies Community",
    "Blog",
    "Product Announcements",
    "Customers",
    "Fireflies for Startups",
    "Media kit",
  ],
};

const LANGUAGES = ["English", "Español", "Deutsch", "Français", "Português (BR)"];

export function CtaAndFooter({ onRequestDemo }: CtaAndFooterProps) {
  const [selectedLang, setSelectedLang] = useState("English");
  const [chatTipOpen, setChatTipOpen] = useState(false);

  return (
    <>
      {/* Work, Handled. CTA (download (12).png) */}
      <section className="bg-black px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl bg-gradient-to-b from-[#2A0E3F] via-[#2C246B] to-[#1D3599] px-6 py-16 text-center shadow-2xl sm:py-20">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Work, Handled.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
              Capture knowledge, find answers, create content, and get things done across your
              apps, all with Fireflies.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition-colors hover:bg-[#6B3BF5]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={onRequestDemo}
                className="rounded-lg border border-white/25 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
              >
                Request Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Column Dark Footer (download (13).png) */}
      <footer className="bg-black px-4 pb-12 pt-14 text-sm text-[#9CA3AF] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            {/* Product */}
            <div>
              <h3 className="text-sm font-semibold text-white">Product</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_COLUMNS.Product.map((item) => (
                  <li key={item}>
                    <Link href="/auth/signup" className="transition-colors hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Use Cases */}
            <div>
              <h3 className="text-sm font-semibold text-white">Use Cases</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_COLUMNS["Use Cases"].map((item) => (
                  <li key={item}>
                    <Link href="#testimonials" className="transition-colors hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Integrations */}
            <div>
              <h3 className="text-sm font-semibold text-white">Integrations</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_COLUMNS.Integrations.map((item) => (
                  <li key={item}>
                    <Link href="#integrations" className="transition-colors hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company + Learn */}
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-white">Company</h3>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {FOOTER_COLUMNS.Company.map((item) => (
                    <li key={item}>
                      <Link href="#security" className="transition-colors hover:text-white">
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Learn</h3>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {FOOTER_COLUMNS.Learn.map((item) => (
                    <li key={item}>
                      <Link href="#faq" className="transition-colors hover:text-white">
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Download + QR + Contact */}
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-white">Download</h3>
                {/* Stylized QR block matching download (13).png */}
                <div
                  className="mt-4 inline-grid grid-cols-5 gap-1 rounded-lg bg-[#D1D5DB] p-2"
                  aria-label="Download mobile app QR code placeholder"
                >
                  {[
                    1, 1, 1, 0, 1,
                    1, 0, 1, 1, 0,
                    1, 1, 0, 1, 1,
                    0, 1, 1, 0, 1,
                    1, 0, 1, 1, 1,
                  ].map((bit, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-[1px] ${bit ? "bg-black" : "bg-transparent"}`}
                    />
                  ))}
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {["Desktop App", "iOS App", "Android App", "Chrome Extension"].map((item) => (
                    <li key={item}>
                      <Link href="/auth/signup" className="transition-colors hover:text-white">
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">Contact &amp; Help</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {["Report bug", "Help Center", "Contact us"].map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={onRequestDemo}
                        className="transition-colors hover:text-white"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Language Bar (download (13).png) */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#181920] pt-8 text-xs text-[#6B7280] md:flex-row">
            <div className="flex items-center gap-3">
              <FirefliesLogo showWordmark={false} size={22} />
              <span>© 2026 Fireflies.ai Corp. Demo Reconstruction.</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {LANGUAGES.map((lang, idx) => (
                <span key={lang} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`transition-colors hover:text-white ${
                      selectedLang === lang ? "font-semibold text-white" : ""
                    }`}
                  >
                    {lang}
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[#9CA3AF]">
              <Link href="#hero" className="hover:text-white">
                LinkedIn
              </Link>
              <Link href="#hero" className="hover:text-white">
                X
              </Link>
              <Link href="#hero" className="hover:text-white">
                YouTube
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Purple Chat FAB (download (9)-(13).png) */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatTipOpen && (
          <div className="mb-3 w-72 rounded-2xl border border-[#2A2D3B] bg-[#13141B] p-4 text-xs text-[#D1D5DB] shadow-2xl">
            <div className="font-semibold text-white">Ask Fred (Demo Support)</div>
            <p className="mt-1.5 leading-relaxed text-[#9CA3AF]">
              Ready to try the interactive onboarding and free workspace? Launch the local demo
              flow with zero credit card required.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Link
                href="/auth/signup"
                className="rounded-lg bg-[#7C5CFF] px-3 py-1.5 font-semibold text-white hover:bg-[#6B46FF]"
              >
                Start Free Demo
              </Link>
              <button
                type="button"
                onClick={() => setChatTipOpen(false)}
                className="rounded-lg px-2.5 py-1.5 text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setChatTipOpen((v) => !v)}
          aria-label="Open Fireflies assistant help"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7C5CFF] text-white shadow-lg shadow-violet-700/40 transition-transform hover:scale-105 hover:bg-[#6B46FF]"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      </div>
    </>
  );
}
