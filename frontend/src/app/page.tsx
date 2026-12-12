"use client";

import { useState } from "react";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { HeroSection } from "@/components/marketing/HeroSection";
import { IntegrationsShowcase } from "@/components/marketing/IntegrationsShowcase";
import { SecurityAndTestimonials } from "@/components/marketing/SecurityAndTestimonials";
import { FaqSection } from "@/components/marketing/FaqSection";
import { CtaAndFooter } from "@/components/marketing/CtaAndFooter";
import { RequestDemoModal } from "@/components/marketing/RequestDemoModal";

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

      <RequestDemoModal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
    </div>
  );
}
