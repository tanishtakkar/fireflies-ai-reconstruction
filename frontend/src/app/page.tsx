"use client";

import { useState } from "react";
import Link from "next/link";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { HeroSection } from "@/components/marketing/HeroSection";
import { IntegrationsShowcase } from "@/components/marketing/IntegrationsShowcase";
import { SecurityAndTestimonials } from "@/components/marketing/SecurityAndTestimonials";
import { FaqSection } from "@/components/marketing/FaqSection";
import { CtaAndFooter } from "@/components/marketing/CtaAndFooter";
import { Modal } from "@/components/ui/Modal";

export default function MarketingHomePage() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      <MarketingHeader onRequestDemo={() => setDemoModalOpen(true)} />
      <main>
        <HeroSection onRequestDemo={() => setDemoModalOpen(true)} />
        <IntegrationsShowcase />
        <SecurityAndTestimonials />
        <FaqSection />
        <CtaAndFooter onRequestDemo={() => setDemoModalOpen(true)} />
      </main>

      <Modal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Explore the Interactive Demo Workspace"
        description="This full-stack Fireflies.ai reconstruction runs as a free shared demonstration workspace—no credit card or sales call required."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-3.5 text-xs leading-relaxed text-violet-200">
            Skip waiting for a demo: jump straight into the local Demo Sign-In and 5-step dynamic
            onboarding wizard to explore the Free Plan workspace immediately.
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDemoModalOpen(false)}
              className="rounded-lg border border-[#2C2F3D] px-4 py-2 text-xs font-medium text-[#D1D5DB] hover:bg-white/5"
            >
              Close
            </button>
            <Link
              href="/auth/signup"
              onClick={() => setDemoModalOpen(false)}
              className="rounded-lg bg-[#7C5CFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B46FF]"
            >
              Launch Free Demo →
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}
