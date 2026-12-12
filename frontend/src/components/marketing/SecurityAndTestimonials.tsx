import { Award, Globe, ShieldCheck, Stethoscope } from "lucide-react";

const SECURITY_CARDS = [
  {
    icon: Award,
    title: "ISO 42001",
    body: "Reference standard for governing and managing AI responsibly across enterprise workflows.",
  },
  {
    icon: ShieldCheck,
    title: "SOC 2 Type II",
    body: "Aligned with industry patterns for data security, privacy, and confidentiality controls.",
  },
  {
    icon: Globe,
    title: "GDPR & Data Privacy",
    body: "Built around strict data-ownership principles so meeting transcripts remain under workspace control.",
  },
  {
    icon: Stethoscope,
    title: "HIPAA & FERPA",
    body: "Enterprise privacy patterns supporting healthcare and education governance requirements.",
  },
];

const TESTIMONIALS = [
  {
    name: "Ed Leon Klinger",
    role: "CEO @Flock",
    initials: "EK",
    quote:
      "Every leadership sync and partner call is searchable within minutes. Our team stays focused on the conversation instead of scrambling for notes.",
  },
  {
    name: "Lee McMahon",
    role: "Co founder @Clara",
    initials: "LM",
    quote:
      "Action items and daily briefs keep product, engineering, and go-to-market aligned without extra status meetings.",
  },
  {
    name: "Achintya Gupta",
    role: "Co founder @Phyllo",
    initials: "AG",
    quote:
      "Having speaker-labeled transcripts paired with structured summaries transformed how we onboard new team members.",
  },
];

export function SecurityAndTestimonials() {
  return (
    <>
      {/* Enterprise-Grade Security Section (download (10).png) */}
      <section id="security" className="ff-security-bg px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px]">
              Enterprise-Grade Security
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C9DBD4] sm:text-base">
              Fireflies is the preferred platform for CIOs across modern teams, offering robust
              admin controls and stringent security protocols.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/55 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-[#B9CCC5]">{card.body}</p>
                </div>
              );
            })}
          </div>

          <p className="mt-10 text-center text-[11px] text-[#8CA69C]">
            Visual reference layout — this local reconstruction is a demonstration workspace and does
            not assert live third-party security certifications.
          </p>
        </div>
      </section>

      {/* Testimonials Section (download (10).png) */}
      <section id="testimonials" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trusted By Teams Everywhere
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-[#22242D] bg-[#111216] p-6"
              >
                <p className="text-sm leading-relaxed text-[#D1D5DB]">&ldquo;{item.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/30 to-pink-500/30 text-xs font-semibold text-white">
                    {item.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{item.name}</div>
                    <div className="text-xs text-[#9CA3AF]">{item.role}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-6 text-center text-[11px] text-[#6B7280]">
            Illustrative reference showcase layout for demonstration purposes.
          </p>
        </div>
      </section>
    </>
  );
}
