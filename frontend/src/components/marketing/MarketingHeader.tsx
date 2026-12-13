"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import {
  AudioLines,
  Bot,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  ChevronDown,
  Chrome,
  Code2,
  DollarSign,
  Film,
  FolderKanban,
  Handshake,
  HardDrive,
  Headphones,
  HeartPulse,
  Home,
  LayoutList,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Mic,
  Monitor,
  NotebookPen,
  Phone,
  Plug,
  Radio,
  SearchCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
  Video,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { SlackIcon } from "@/components/ui/BrandIcons";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";

interface MarketingHeaderProps {
  onRequestDemo: () => void;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  topOffsetClass?: string;
}

type MegaMenuKey = "Product" | "Solutions" | "Integration" | "Resources";

interface MenuItem {
  label: string;
  href: string;
  icon: ReactNode;
  badge?: string;
}

interface ProductColumn {
  heading: string;
  items: MenuItem[];
}

const PRODUCT_COLUMNS: ProductColumn[] = [
  {
    heading: "CAPTURE",
    items: [
      { label: "AI Notetaker", href: "/product/ai-notetaker", icon: <NotebookPen className="h-4 w-4" /> },
      { label: "Fireflies Talk", href: "/product/talk", icon: <Radio className="h-4 w-4" /> },
      { label: "Fireflies Clips", href: "/product/clips", icon: <Film className="h-4 w-4" /> },
      { label: "Fireflies FLY", href: "/product/fly", icon: <AudioLines className="h-4 w-4" />, badge: "Preview" },
    ],
  },
  {
    heading: "AI ASSISTANTS",
    items: [
      { label: "Personal Assistant", href: "/product/personal-assistant", icon: <Zap className="h-4 w-4" /> },
      { label: "Email Assistant", href: "/product/email-assistant", icon: <Mail className="h-4 w-4" /> },
      { label: "Slack Assistant", href: "/product/slack-assistant", icon: <SlackIcon className="h-4 w-4" /> },
      { label: "Live Assist", href: "/product/live-assist", icon: <MessageSquare className="h-4 w-4" /> },
    ],
  },
  {
    heading: "AUTOMATION",
    items: [
      { label: "FredBots", href: "/product/fredbots", icon: <Sparkles className="h-4 w-4" /> },
      { label: "AskFred", href: "/product/askfred", icon: <Bot className="h-4 w-4" /> },
      { label: "Voice Agents", href: "/product/voice-agents", icon: <Headphones className="h-4 w-4" /> },
      { label: "Scheduler", href: "/product/scheduler", icon: <CalendarClock className="h-4 w-4" /> },
      { label: "Integrations", href: "/product/integrations", icon: <Plug className="h-4 w-4" /> },
    ],
  },
  {
    heading: "PLATFORMS",
    items: [
      { label: "Desktop App", href: "/product/desktop-app", icon: <Monitor className="h-4 w-4" />, badge: "Preview" },
      { label: "Mobile", href: "/product/mobile", icon: <Smartphone className="h-4 w-4" />, badge: "Preview" },
      { label: "Chrome Extension", href: "/product/chrome-extension", icon: <Chrome className="h-4 w-4" />, badge: "Preview" },
    ],
  },
];

const SOLUTIONS_COLUMNS: MenuItem[][] = [
  [
    { label: "Sales", href: "/solutions/sales", icon: <Headphones className="h-4 w-4" /> },
    { label: "Marketing", href: "/solutions/marketing", icon: <Megaphone className="h-4 w-4" /> },
    { label: "Venture Capital", href: "/solutions/sales#roles", icon: <Briefcase className="h-4 w-4" /> },
    { label: "Finance", href: "/solutions/sales#pricing", icon: <DollarSign className="h-4 w-4" /> },
  ],
  [
    { label: "Podcasting", href: "/product/ai-notetaker#use-cases", icon: <Mic className="h-4 w-4" /> },
    { label: "Recruiting", href: "/product/personal-assistant#teams", icon: <Users className="h-4 w-4" /> },
    { label: "Product & User-Research", href: "/solutions/marketing#analytics", icon: <SearchCheck className="h-4 w-4" /> },
  ],
  [
    { label: "Engineering", href: "/product/fredbots#engineering", icon: <Code2 className="h-4 w-4" /> },
    { label: "Healthcare", href: "/#security", icon: <HeartPulse className="h-4 w-4" /> },
    { label: "Real Estate", href: "/product/scheduler", icon: <Home className="h-4 w-4" /> },
  ],
];

const INTEGRATION_COLUMNS: MenuItem[][] = [
  [
    { label: "Video Conferencing", href: "/product/integrations?category=Video+Conferencing", icon: <Video className="h-4 w-4" /> },
    { label: "Calendar", href: "/product/integrations?category=Calendar", icon: <Calendar className="h-4 w-4" /> },
    { label: "Collaboration", href: "/product/integrations?category=Collaboration", icon: <Handshake className="h-4 w-4" /> },
    { label: "CRM", href: "/product/integrations?category=CRM", icon: <UserCheck className="h-4 w-4" /> },
  ],
  [
    { label: "Storage", href: "/product/integrations?category=Storage", icon: <HardDrive className="h-4 w-4" /> },
    { label: "Dialers", href: "/product/integrations?category=Dialers", icon: <Phone className="h-4 w-4" /> },
    { label: "Audio Recording", href: "/product/integrations?category=Audio+Recording", icon: <AudioLines className="h-4 w-4" /> },
  ],
  [
    { label: "Project Management", href: "/product/integrations?category=Project+Management", icon: <FolderKanban className="h-4 w-4" /> },
    { label: "Notes", href: "/product/integrations?category=Notes", icon: <LayoutList className="h-4 w-4" /> },
    { label: "Zapier and API", href: "/product/integrations?category=Zapier+and+API", icon: <Workflow className="h-4 w-4" /> },
  ],
];

const RESOURCES_ITEMS: { label: string; desc: string; href: string; icon: ReactNode }[] = [
  {
    label: "Frequently Asked Questions",
    desc: "Answers on AI skills, transcripts & privacy",
    href: "/#faq",
    icon: <MessageSquare className="h-4 w-4" />,
  },
  {
    label: "Trust & Security",
    desc: "Workspace architecture & demo boundaries",
    href: "/#security",
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: "Try Free Demo",
    desc: "Launch interactive onboarding wizard",
    href: "/auth/signup",
    icon: <Sparkles className="h-4 w-4" />,
  },
];

function MegaItemLink({ item, onSelect }: { item: MenuItem; onSelect: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onSelect}
      className="group flex items-center gap-3 rounded-[9px] px-2.5 py-2 text-[13.5px] font-medium text-[#ECECF2] transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C52F6]"
    >
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-white/[0.09] bg-[#16161B] text-[#B8B8C4] transition-colors group-hover:border-white/20 group-hover:bg-[#1E1E26] group-hover:text-white">
        {item.icon}
      </span>
      <span className="truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-normal text-[#8E8E9A]">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

/**
 * Transparent desktop/mobile navigation header with full-width hover-triggered dark Mega Menu
 * for Product (4 cols), Solutions (3 cols), Integration (3 cols), and Resources.
 */
export function MarketingHeader({
  onRequestDemo,
  primaryCtaLabel = "Open App",
  primaryCtaHref = "/dashboard",
  topOffsetClass = "top-0",
}: MarketingHeaderProps) {
  const router = useRouter();
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const prefersReducedMotion = useReducedMotion();
  const [activeMenu, setActiveMenu] = useState<MegaMenuKey | null>(null);
  const [openingApp, setOpeningApp] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<MegaMenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenuImmediate = useCallback(
    (key: MegaMenuKey) => {
      clearCloseTimer();
      setActiveMenu(key);
    },
    [clearCloseTimer],
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  }, [clearCloseTimer]);

  const closeAll = useCallback(() => {
    clearCloseTimer();
    setActiveMenu(null);
    setMobileOpen(false);
    setMobileAccordion(null);
  }, [clearCloseTimer]);

  const handleOpenApp = useCallback(async () => {
    if (openingApp) return;
    closeAll();
    if (primaryCtaHref !== "/dashboard") {
      router.push(primaryCtaHref);
      return;
    }
    setOpeningApp(true);
    try {
      const res = await fetch("/api/v1/auth/session", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      router.push(res.ok ? "/dashboard" : "/auth/login");
    } catch {
      router.push("/auth/login");
    } finally {
      setOpeningApp(false);
    }
  }, [openingApp, closeAll, primaryCtaHref, router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAll();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        clearCloseTimer();
        setActiveMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      clearCloseTimer();
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [clearCloseTimer, closeAll]);

  const isHeaderSolid = scrolled || mobileOpen || activeMenu !== null;

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleClose}
      onMouseEnter={clearCloseTimer}
      className={`fixed inset-x-0 ${topOffsetClass} z-50 w-full transition-[background-color,border-color,top] duration-200 ${
        activeMenu !== null
          ? "border-b border-white/10 bg-[#060608]/95 backdrop-blur-md"
          : isHeaderSolid
            ? "border-b border-white/10 bg-[#0B1233]/85 backdrop-blur-md"
            : "bg-transparent"
      }`}
    >
      {/* Main 68px Navigation Bar */}
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Brand + Full Desktop Navigation */}
        <div className="flex items-center gap-6 xl:gap-8">
          <Link href="/" onClick={closeAll} className="shrink-0" aria-label="fireflies.ai home">
            <FirefliesLogo size={24} wordmarkClassName="text-[15.5px] font-semibold text-white" />
          </Link>

          <nav
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
            aria-label="Primary navigation"
          >
            {(
              [
                { key: "Product" as const, label: tNav("product") },
                { key: "Solutions" as const, label: tNav("solutions") },
                { key: "Integration" as const, label: tNav("integration") },
                { key: "Resources" as const, label: tNav("resources") },
              ] as const
            ).map(({ key, label }) => {
              const isOpen = activeMenu === key;
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => openMenuImmediate(key)}
                  onFocus={() => openMenuImmediate(key)}
                  onClick={() => setActiveMenu(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  aria-controls={`mega-menu-${key.toLowerCase()}`}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C52F6] xl:px-3 ${
                    isOpen
                      ? "bg-white/[0.1] text-white"
                      : "text-white/90 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  <span>{label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-white/70 transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </button>
              );
            })}

            <Link
              href="/#security"
              onMouseEnter={() => scheduleClose()}
              onClick={closeAll}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-white/[0.08] hover:text-white xl:px-3"
            >
              {tNav("enterprise")}
            </Link>
            <Link
              href="/solutions/sales#pricing"
              onMouseEnter={() => scheduleClose()}
              onClick={closeAll}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-white/90 transition-colors hover:bg-white/[0.08] hover:text-white xl:px-3"
            >
              {tNav("pricing")}
            </Link>
          </nav>
        </div>

        {/* Right: Language + Request Demo + Open App (Desktop) */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSelector variant="compact" />
          <button
            type="button"
            onClick={() => {
              closeAll();
              onRequestDemo();
            }}
            className="whitespace-nowrap rounded-[8px] bg-white px-4 py-2 text-[13px] font-medium text-[#14141A] shadow-sm transition-colors hover:bg-white/90"
          >
            {tCommon("requestDemo")}
          </button>
          <button
            type="button"
            disabled={openingApp}
            onClick={() => void handleOpenApp()}
            className="whitespace-nowrap rounded-[8px] bg-[#7C52F6] px-4 py-2 text-[13px] font-medium text-white shadow-sm shadow-[#7C52F6]/30 transition-colors hover:bg-[#6B42E6] disabled:opacity-60"
          >
            {primaryCtaLabel === "Open App" ? tCommon("openApp") : primaryCtaLabel}
          </button>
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

      {/* ================================================================= */}
      {/* DESKTOP FULL-WIDTH HOVER-TRIGGERED DARK MEGA MENU PANEL           */}
      {/* ================================================================= */}
      <AnimatePresence>
        {activeMenu && (
          <motion.div
            id={`mega-menu-${activeMenu.toLowerCase()}`}
            role="region"
            aria-label={`${activeMenu} menu`}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="hidden w-full border-b border-white/[0.1] bg-[#060608]/[0.98] shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl lg:block"
          >
            <div className="mx-auto max-w-[1280px] px-10 py-8">
              {activeMenu === "Product" && (
                <div className="grid grid-cols-4 gap-8">
                  {PRODUCT_COLUMNS.map((col) => (
                    <div key={col.heading}>
                      <div className="mb-3 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7A86]">
                        {col.heading}
                      </div>
                      <div className="space-y-1">
                        {col.items.map((item) => (
                          <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeMenu === "Solutions" && (
                <div className="grid grid-cols-3 gap-10">
                  {SOLUTIONS_COLUMNS.map((col, idx) => (
                    <div key={idx} className="space-y-1.5">
                      {col.map((item) => (
                        <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {activeMenu === "Integration" && (
                <div className="grid grid-cols-3 gap-10">
                  {INTEGRATION_COLUMNS.map((col, idx) => (
                    <div key={idx} className="space-y-1.5">
                      {col.map((item) => (
                        <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {activeMenu === "Resources" && (
                <div className="grid max-w-4xl grid-cols-3 gap-6">
                  {RESOURCES_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeAll}
                      className="group flex items-start gap-3 rounded-[11px] border border-white/[0.06] bg-[#101014] p-3.5 transition-colors hover:border-white/15 hover:bg-[#17171E]"
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-[#1B1B22] text-[#B8B8C4] group-hover:text-white">
                        {item.icon}
                      </span>
                      <div>
                        <div className="text-[13.5px] font-medium text-white">{item.label}</div>
                        <div className="mt-0.5 text-[12px] text-[#8E8E9A]">{item.desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* MOBILE / TABLET RESPONSIVE ACCORDION DRAWER                       */}
      {/* ================================================================= */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-68px)] overflow-y-auto border-t border-white/10 bg-[#0A0B18]/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden">
          <div className="space-y-1">
            {/* Product Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileAccordion === "Product"}
                onClick={() =>
                  setMobileAccordion((prev) => (prev === "Product" ? null : "Product"))
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
              >
                <span>Product</span>
                <ChevronDown
                  className={`h-4 w-4 text-white/60 transition-transform ${
                    mobileAccordion === "Product" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileAccordion === "Product" && (
                <div className="mt-1 space-y-4 rounded-[12px] border border-white/10 bg-[#060608] p-3.5">
                  {PRODUCT_COLUMNS.map((col) => (
                    <div key={col.heading}>
                      <div className="mb-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#7A7A86]">
                        {col.heading}
                      </div>
                      <div className="space-y-0.5">
                        {col.items.map((item) => (
                          <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Solutions Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileAccordion === "Solutions"}
                onClick={() =>
                  setMobileAccordion((prev) => (prev === "Solutions" ? null : "Solutions"))
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`h-4 w-4 text-white/60 transition-transform ${
                    mobileAccordion === "Solutions" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileAccordion === "Solutions" && (
                <div className="mt-1 grid grid-cols-1 gap-0.5 rounded-[12px] border border-white/10 bg-[#060608] p-3 sm:grid-cols-2">
                  {SOLUTIONS_COLUMNS.flat().map((item) => (
                    <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                  ))}
                </div>
              )}
            </div>

            {/* Integration Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileAccordion === "Integration"}
                onClick={() =>
                  setMobileAccordion((prev) => (prev === "Integration" ? null : "Integration"))
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
              >
                <span>Integration</span>
                <ChevronDown
                  className={`h-4 w-4 text-white/60 transition-transform ${
                    mobileAccordion === "Integration" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileAccordion === "Integration" && (
                <div className="mt-1 grid grid-cols-1 gap-0.5 rounded-[12px] border border-white/10 bg-[#060608] p-3 sm:grid-cols-2">
                  {INTEGRATION_COLUMNS.flat().map((item) => (
                    <MegaItemLink key={item.label} item={item} onSelect={closeAll} />
                  ))}
                </div>
              )}
            </div>

            {/* Resources Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileAccordion === "Resources"}
                onClick={() =>
                  setMobileAccordion((prev) => (prev === "Resources" ? null : "Resources"))
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-4 w-4 text-white/60 transition-transform ${
                    mobileAccordion === "Resources" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileAccordion === "Resources" && (
                <div className="mt-1 space-y-1 rounded-[12px] border border-white/10 bg-[#060608] p-3">
                  {RESOURCES_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeAll}
                      className="block rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/90 hover:bg-white/[0.07]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="#security"
              onClick={closeAll}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
            >
              Enterprise
            </Link>
            <Link
              href="#faq"
              onClick={closeAll}
              className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/90 hover:bg-white/[0.07]"
            >
              Pricing
            </Link>

            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  onRequestDemo();
                }}
                className="w-full rounded-[9px] bg-white px-4 py-2.5 text-center text-[13.5px] font-medium text-[#14141A]"
              >
                Request Demo
              </button>
              <button
                type="button"
                disabled={openingApp}
                onClick={() => void handleOpenApp()}
                className="w-full rounded-[9px] bg-[#7C52F6] px-4 py-2.5 text-center text-[13.5px] font-medium text-white disabled:opacity-60"
              >
                {tCommon("openApp")}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
