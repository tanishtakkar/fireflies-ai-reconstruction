"use client";

import { useEffect, useState } from "react";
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

/**
 * Transparent desktop/mobile navigation header positioned cleanly over the scenic hero,
 * matching the Fireflies reference hierarchy:
 * Brand | Product ▾ | Solutions ▾ | Integration ▾ | Resources ▾ | Enterprise | Pricing | Request Demo | Open App
 */
export function MarketingHeader({ onRequestDemo }: MarketingHeaderProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full transition-colors duration-200 ${
        scrolled || mobileOpen
          ? "border-b border-white/10 bg-[#0B1233]/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Brand + Full Desktop Navigation */}
        <div className="flex items-center gap-6 xl:gap-8">
          <Link href="/" className="shrink-0" aria-label="fireflies.ai home">
            <FirefliesLogo size={24} wordmarkClassName="text-[15.5px] font-semibold text-white" />
          </Link>

          <nav
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
            aria-label="Primary navigation"
          >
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
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-white/[0.08] hover:text-white xl:px-3"
                  >
                    <span>{key}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-white/70 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full w-64 pt-1.5">
                      <div className="rounded-xl border border-white/15 bg-[#121026]/95 p-2 shadow-2xl backdrop-blur-xl">
                        {items.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="block rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.08]"
                          >
                            <div className="text-[13px] font-medium text-white">{item.label}</div>
                            <div className="text-[11.5px] text-white/65">{item.desc}</div>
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
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-white/[0.08] hover:text-white xl:px-3"
            >
              Enterprise
            </Link>
            <Link
              href="#faq"
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-white/[0.08] hover:text-white xl:px-3"
            >
              Pricing
            </Link>
          </nav>
        </div>

        {/* Right: Request Demo + Open App (Desktop) */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={onRequestDemo}
            className="whitespace-nowrap rounded-[8px] bg-white px-4 py-2 text-[13px] font-medium text-[#14141A] shadow-sm transition-colors hover:bg-white/90"
          >
            Request Demo
          </button>
          <Link
            href="/dashboard"
            className="whitespace-nowrap rounded-[8px] bg-[#7C52F6] px-4 py-2 text-[13px] font-medium text-white shadow-sm shadow-[#7C52F6]/30 transition-colors hover:bg-[#6B42E6]"
          >
            Open App
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0D1029]/95 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="#hero"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Product
            </Link>
            <Link
              href="#testimonials"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Solutions
            </Link>
            <Link
              href="#integrations"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Integration
            </Link>
            <Link
              href="#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Resources
            </Link>
            <Link
              href="#security"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Enterprise
            </Link>
            <Link
              href="#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.08] hover:text-white"
            >
              Pricing
            </Link>

            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRequestDemo();
                }}
                className="w-full rounded-[9px] bg-white px-4 py-2.5 text-center text-[13.5px] font-medium text-[#14141A]"
              >
                Request Demo
              </button>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full rounded-[9px] bg-[#7C52F6] px-4 py-2.5 text-center text-[13.5px] font-medium text-white"
              >
                Open App
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
