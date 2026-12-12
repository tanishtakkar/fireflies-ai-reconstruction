"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";

interface MarketingHeaderProps {
  onRequestDemo: () => void;
}

const NAV_DROPDOWNS: Record<string, { label: string; desc: string; href: string }[]> = {
  Product: [
    { label: "AI Notetaker", desc: "Transcribe & summarize every meeting", href: "#hero" },
    { label: "AskFred AI", desc: "Ask questions across conversations", href: "#apps" },
    { label: "Integrations Wall", desc: "Sync notes to CRM, Slack & Notion", href: "#integrations" },
    { label: "Enterprise Security", desc: "Privacy & compliance reference", href: "#security" },
  ],
  Solutions: [
    { label: "Engineering Teams", desc: "Sprint recaps & technical action items", href: "#testimonials" },
    { label: "Sales & RevOps", desc: "Auto-log call briefs to CRM", href: "#integrations" },
    { label: "Product & UX", desc: "Capture customer interviews", href: "#hero" },
  ],
  Integration: [
    { label: "Video Conferencing", desc: "Zoom, Google Meet & MS Teams", href: "#integrations" },
    { label: "Slack & Email", desc: "Automated recaps & follow-ups", href: "#integrations" },
    { label: "Project Trackers", desc: "Linear, Jira, Notion & Asana", href: "#integrations" },
  ],
  Resources: [
    { label: "Frequently Asked Questions", desc: "Answers on AI skills & privacy", href: "#faq" },
    { label: "Trust & Security", desc: "Reference governance controls", href: "#security" },
    { label: "Try Free Demo", desc: "Launch interactive onboarding", href: "/auth/signup" },
  ],
};

export function MarketingHeader({ onRequestDemo }: MarketingHeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar (download (9).png) */}
      {bannerVisible && (
        <div className="relative flex items-center justify-center bg-[#7C5CFF] px-10 py-2 text-center text-xs font-medium text-white sm:text-[13px]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded bg-[#22C55E] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#052E16]">
              NEW
            </span>
            <span>
              Meet Fireflies Scheduler: free booking links, set up by Fred.{" "}
              <Link
                href="/auth/signup"
                className="underline decoration-white/80 underline-offset-2 transition-opacity hover:opacity-85"
              >
                Get your link →
              </Link>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* White Sticky Navigation Header (download (9).png) */}
      <div className="border-b border-[#E5E7EB] bg-white text-[#1F2937]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <Link href="/" className="shrink-0">
              <FirefliesLogo size={24} wordmarkClassName="text-[#111827] text-[16px]" />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
              {Object.entries(NAV_DROPDOWNS).map(([key, items]) => {
                const isOpen = openMenu === key;
                return (
                  <div
                    key={key}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(key)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenMenu(isOpen ? null : key)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[14px] font-medium text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827]"
                    >
                      {key}
                      <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full w-64 pt-1">
                        <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                          {items.map((item) => (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg px-3 py-2 transition-colors hover:bg-violet-50"
                            >
                              <div className="text-sm font-medium text-[#111827]">{item.label}</div>
                              <div className="text-xs text-[#6B7280]">{item.desc}</div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <Link
                href="#security"
                className="rounded-lg px-3 py-2 text-[14px] font-medium text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827]"
              >
                Enterprise
              </Link>
              <Link
                href="#faq"
                className="rounded-lg px-3 py-2 text-[14px] font-medium text-[#374151] transition-colors hover:bg-gray-100 hover:text-[#111827]"
              >
                Pricing
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/auth/login"
              className="px-3 py-2 text-[14px] font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6]"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={onRequestDemo}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-[14px] font-medium text-[#1F2937] shadow-sm transition-colors hover:bg-gray-50"
            >
              Request Demo
            </button>
            <Link
              href="/auth/signup"
              className="rounded-lg bg-[#7C5CFF] px-4 py-2 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#6B46FF]"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-[#374151] hover:bg-gray-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-gray-200 bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-2">
              <Link href="#hero" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100">
                Product
              </Link>
              <Link href="#integrations" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100">
                Integrations
              </Link>
              <Link href="#security" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100">
                Enterprise & Security
              </Link>
              <Link href="#faq" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100">
                FAQ
              </Link>
              <div className="mt-2 flex flex-col gap-2 border-t border-gray-100 pt-3">
                <Link
                  href="/auth/login"
                  className="rounded-lg border border-gray-200 px-4 py-2 text-center text-sm font-semibold text-[#6D28D9]"
                >
                  Login
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onRequestDemo();
                  }}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800"
                >
                  Request Demo
                </button>
                <Link
                  href="/auth/signup"
                  className="rounded-lg bg-[#7C5CFF] px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started Free
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
