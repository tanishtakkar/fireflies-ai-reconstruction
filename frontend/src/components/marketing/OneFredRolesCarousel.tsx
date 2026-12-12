"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface RoleCard {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
}

const ROLE_CARDS: RoleCard[] = [
  {
    id: "sales",
    title: "Sales",
    description:
      "Prepare for calls, capture customer context, update your CRM, and keep deals moving.",
    image: "/images/roles/role-sales.jpg",
    alt: "Sales professional working at a desk with the purple Fred AI mascot wearing a headset",
    href: "/solutions/sales",
  },
  {
    id: "recruiting",
    title: "Recruiting",
    description:
      "Capture interviews, compare candidates, create reports, and keep hiring teams aligned.",
    image: "/images/roles/role-recruiting.jpg",
    alt: "Recruiting specialist smiling at a laptop with the purple Fred AI mascot waving on the desk",
    href: "/product/personal-assistant#teams",
  },
  {
    id: "marketing",
    title: "Marketing",
    description:
      "Turn customer and team knowledge into insights, content, reports, and campaigns.",
    image: "/images/roles/role-marketing.jpg",
    alt: "Marketing strategist reviewing creative plans with the purple Fred AI mascot beside a megaphone",
    href: "/solutions/marketing",
  },
  {
    id: "leadership",
    title: "Leadership",
    description:
      "Get daily briefs, team updates, and answers on decisions across every department.",
    image: "/images/roles/role-leadership.jpg",
    alt: "Executive leader at a conference table with the purple Fred AI mascot holding a checklist",
    href: "/product/personal-assistant",
  },
];

export function OneFredRolesCarousel() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  const scrollByCard = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="roles-carousel"
      aria-label="One Fred. Many Roles."
      className="bg-[#0D0D10] py-20 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Left Heading + CTA, Right Prev/Next Controls */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              One Fred. Many Roles.
            </h2>
            <p className="mt-2.5 text-sm text-white/65 sm:text-base">
              Use Fred across sales, recruiting, marketing, and leadership.
            </p>
            <div className="mt-6">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-[#7045EA] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-colors hover:bg-[#5E35D4]"
              >
                Get Started For Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              disabled={!canScrollLeft}
              aria-label="Previous role cards"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              disabled={!canScrollRight}
              aria-label="Next role cards"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Snap Carousel with Right-Edge Partial Card Peek */}
        <div
          ref={trackRef}
          onScroll={updateScrollState}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") scrollByCard("next");
            if (e.key === "ArrowLeft") scrollByCard("prev");
          }}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Fred roles carousel"
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7045EA] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {ROLE_CARDS.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              className="group flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#16161A] transition-colors hover:border-white/20 sm:w-[320px] lg:w-[31%]"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#1D1B26]">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 640px) 82vw, (max-width: 1024px) 320px, 360px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-semibold text-white">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">{card.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
