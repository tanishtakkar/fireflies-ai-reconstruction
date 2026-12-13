"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarTone: string;
  quote: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "ed-leon-klinger",
    name: "Ed Leon Klinger",
    role: "CEO @Flock",
    initials: "EK",
    avatarTone: "from-[#2B3344] to-[#1A1E28]",
    quote:
      "Every leadership sync and partner call is searchable within minutes. Our team stays focused on the conversation instead of scrambling for notes.",
  },
  {
    id: "lee-mcmahon",
    name: "Lee McMahon",
    role: "Co founder @Clara",
    initials: "LM",
    avatarTone: "from-[#353942] to-[#1D1F25]",
    quote:
      "Action items and daily briefs keep product, engineering, and go-to-market aligned without extra status meetings.",
  },
  {
    id: "achintya-gupta",
    name: "Achintya Gupta",
    role: "Co founder @Phyllo",
    initials: "AG",
    avatarTone: "from-[#2E2A3B] to-[#1A1822]",
    quote:
      "Having speaker-labeled transcripts paired with structured summaries transformed how we onboard new team members.",
  },
  {
    id: "maya-lin",
    name: "Maya Lin",
    role: "VP of Product @Northstar",
    initials: "ML",
    avatarTone: "from-[#26353A] to-[#162024]",
    quote:
      "Customer discovery notes flow straight into our weekly roadmap review so decisions always stay grounded in real conversations.",
  },
];

function TestimonialCardList({ copyKey }: { copyKey: "a" | "b" }) {
  return (
    <div
      className="flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5"
      aria-hidden={copyKey === "b" ? "true" : undefined}
    >
      {TESTIMONIALS.map((item) => (
        <article
          key={`${copyKey}-${item.id}`}
          data-testid={`testimonial-card-${copyKey}`}
          className="flex w-[300px] shrink-0 flex-col justify-start rounded-[10px] border border-white/[0.07] bg-[#101012] px-5 py-5 transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#141418] sm:w-[370px] sm:px-6 sm:py-6 lg:w-[400px]"
        >
          {/* Top Row: Author Identity (Portrait + Name + Designation) */}
          <div data-testid="testimonial-author" className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-white/[0.1] bg-gradient-to-br ${item.avatarTone} text-[12px] font-medium tracking-wide text-white/90`}
            >
              {item.initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-medium leading-snug text-[#F3F3F5]">
                {item.name}
              </div>
              <div className="truncate text-[12px] leading-snug text-[#8E8E98]">
                {item.role}
              </div>
            </div>
          </div>

          {/* Bottom Area: Testimonial Quote */}
          <blockquote
            data-testid="testimonial-quote"
            className="mt-5 text-[13.5px] leading-[1.58] text-[#B8B8C2]"
          >
            &ldquo;{item.quote}&rdquo;
          </blockquote>
        </article>
      ))}
    </div>
  );
}

export function TestimonialsMarquee() {
  const t = useTranslations("homepage");
  const [pageHidden, setPageHidden] = useState(false);

  useEffect(() => {
    const onVisibilityChange = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const trackStyle = {
    "--marquee-duration": "40s",
  } as CSSProperties;

  return (
    <section
      id="testimonials"
      aria-label="Trusted By Teams Everywhere"
      className="bg-black px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px]">
        <h2 className="text-center text-[28px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F3F3F5] sm:text-[34px] lg:text-[36px]">
          {t("testimonialsTitle")}
        </h2>

        {/* Continuous Right-to-Left Marquee Viewport with Subtle Edge Fades */}
        <div
          role="region"
          aria-label="Customer testimonials marquee"
          data-testid="testimonials-marquee-viewport"
          data-marquee-paused={pageHidden ? "true" : "false"}
          className="relative mt-14 overflow-hidden motion-reduce:overflow-x-auto"
        >
          {/* Left Edge Fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-black via-black/75 to-transparent sm:w-24"
          />
          {/* Right Edge Fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-black via-black/75 to-transparent sm:w-24"
          />

          {/* Seamless Duplicated Track (moves Right -> Left via ffMarqueeLeft) */}
          <div
            data-testid="testimonials-marquee-track"
            data-direction="rtl"
            className="ff-marquee-left flex w-max items-stretch"
            style={trackStyle}
          >
            <TestimonialCardList copyKey="a" />
            <TestimonialCardList copyKey="b" />
          </div>
        </div>

        <p className="mt-7 text-center text-[11px] text-[#6B7280]">
          {t("testimonialsDisclosure")}
        </p>
      </div>
    </section>
  );
}
