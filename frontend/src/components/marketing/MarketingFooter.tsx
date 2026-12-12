"use client";

import { useState } from "react";
import Link from "next/link";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { PublicSupportWidget } from "./PublicSupportWidget";

const FOOTER_COLUMNS = {
  Product: [
    { label: "Features", href: "/#integrations" },
    { label: "AI Notetaker", href: "/product/ai-notetaker" },
    { label: "Fireflies Talk", href: "/product/talk" },
    { label: "Fireflies Clips", href: "/product/clips" },
    { label: "Fireflies FLY", href: "/product/fly" },
    { label: "Personal Assistant", href: "/product/personal-assistant" },
    { label: "Email Assistant", href: "/product/email-assistant" },
    { label: "Live Assist", href: "/product/live-assist" },
    { label: "Voice Agents", href: "/product/voice-agents" },
    { label: "Slack Assistant", href: "/product/slack-assistant" },
    { label: "Scheduler", href: "/product/scheduler" },
    { label: "FredBots & AI Skills", href: "/product/fredbots" },
    { label: "AskFred AI", href: "/product/askfred" },
    { label: "Pricing", href: "/solutions/sales#pricing" },
    { label: "Security", href: "/#security" },
  ],
  "Use Cases": [
    { label: "Sales", href: "/solutions/sales" },
    { label: "Marketing", href: "/solutions/marketing" },
    { label: "Recruiting", href: "/product/personal-assistant#teams" },
    { label: "Product & User Research", href: "/solutions/marketing#analytics" },
    { label: "Collaboration", href: "/product/slack-assistant" },
    { label: "Engineering", href: "/product/fredbots#engineering" },
    { label: "Venture Capital", href: "/solutions/sales#roles" },
    { label: "Healthcare", href: "/#security" },
    { label: "Podcasting", href: "/product/ai-notetaker#use-cases" },
    { label: "Real Estate", href: "/product/scheduler" },
  ],
  Integrations: [
    { label: "All integrations", href: "/product/integrations" },
    { label: "Video conferencing", href: "/product/integrations?category=Video+Conferencing" },
    { label: "Audio recording", href: "/product/integrations?category=Audio+Recording" },
    { label: "CRM", href: "/product/integrations?category=CRM" },
    { label: "Dialers", href: "/product/integrations?category=Dialers" },
    { label: "Collaboration", href: "/product/integrations?category=Collaboration" },
    { label: "Storage", href: "/product/integrations?category=Storage" },
  ],
  Company: [
    { label: "About", href: "/#security" },
    { label: "Workspace Demo", href: "/dashboard" },
    { label: "Security Architecture", href: "/#security" },
    { label: "Terms of Service", href: "/auth/login" },
    { label: "Privacy Policy", href: "/auth/login" },
  ],
  Learn: [
    { label: "Guide | Help center", href: "/#faq" },
    { label: "AskFred AI", href: "/dashboard" },
    { label: "Meetings Library", href: "/meetings" },
    { label: "Import Transcript", href: "/meetings/import" },
    { label: "Free Plan", href: "/plan" },
  ],
};

const LANGUAGES = ["English", "Español", "Deutsch", "Français", "Português (BR)"];

export function MarketingFooter() {
  const [selectedLang, setSelectedLang] = useState("English");

  return (
    <>
      <footer className="border-t border-white/[0.06] bg-black px-4 pb-12 pt-14 text-sm text-[#9CA3AF] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            {/* Product */}
            <div>
              <h3 className="text-sm font-semibold text-white">Product</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_COLUMNS.Product.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-white">
                      {item.label}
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
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-white">
                      {item.label}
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
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-white">
                      {item.label}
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
                    <li key={item.label}>
                      <Link href={item.href} className="transition-colors hover:text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Learn</h3>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {FOOTER_COLUMNS.Learn.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="transition-colors hover:text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Download + Contact & Help */}
            <div className="col-span-2 space-y-6 md:col-span-1">
              <div>
                <h3 className="text-sm font-semibold text-white">Download</h3>
                {/* Stylized QR code block */}
                <div
                  className="mt-4 inline-grid grid-cols-7 gap-0.5 rounded-lg bg-white p-2"
                  aria-label="Workspace QR code preview"
                >
                  {[
                    1, 1, 1, 0, 1, 1, 1,
                    1, 0, 1, 1, 1, 0, 1,
                    1, 1, 1, 0, 1, 1, 1,
                    0, 1, 0, 1, 0, 1, 0,
                    1, 1, 1, 1, 0, 1, 1,
                    1, 0, 1, 0, 1, 0, 1,
                    1, 1, 1, 0, 1, 1, 0,
                  ].map((bit, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-[1px] ${bit ? "bg-[#0F172A]" : "bg-white"}`}
                    />
                  ))}
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  <li>
                    <Link href="/product/desktop-app" className="hover:text-white">
                      Desktop App (Preview)
                    </Link>
                  </li>
                  <li>
                    <Link href="/product/mobile" className="hover:text-white">
                      Mobile (Preview)
                    </Link>
                  </li>
                  <li>
                    <Link href="/product/chrome-extension" className="hover:text-white">
                      Chrome Extension (Preview)
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">Contact &amp; Help</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li>
                    <Link href="/#faq" className="hover:text-white">
                      Help Center
                    </Link>
                  </li>
                  <li>
                    <Link href="/auth/signup" className="hover:text-white">
                      Open Free Workspace
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Copyright, Language, Social Bar */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#6B7280] md:flex-row">
            <div className="flex items-center gap-3">
              <FirefliesLogo size={20} showWordmark={false} />
              <span>© 2026 Fireflies Reconstruction Demo. Local Full-Stack Project.</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {LANGUAGES.map((lang, idx) => (
                <span key={lang} className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`transition-colors ${
                      selectedLang === lang ? "font-semibold text-white" : "hover:text-white"
                    }`}
                  >
                    {lang}
                  </button>
                  {idx < LANGUAGES.length - 1 && <span className="text-white/20">·</span>}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 text-white/60">
              <Link
                href="/dashboard"
                aria-label="Open Workspace"
                className="rounded p-1 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="text-xs font-bold">in</span>
              </Link>
              <Link
                href="/meetings"
                aria-label="Meetings"
                className="rounded p-1 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="text-xs font-bold">𝕏</span>
              </Link>
              <Link
                href="/ai-skills"
                aria-label="AI Skills"
                className="rounded p-1 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="text-xs font-bold">▶</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Full Fireflies-Style Public Support Chat Widget */}
      <PublicSupportWidget />
    </>
  );
}
