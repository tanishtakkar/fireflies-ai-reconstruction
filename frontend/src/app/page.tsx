"use client";

import { MarketingShell } from "@/components/marketing/MarketingShell";
import { HeroSection } from "@/components/marketing/HeroSection";
import { FredHomepageSections } from "@/components/marketing/FredHomepageSections";
import { OneFredRolesCarousel } from "@/components/marketing/OneFredRolesCarousel";
import { IntegrationsShowcase } from "@/components/marketing/IntegrationsShowcase";
import { SecurityAndTestimonials } from "@/components/marketing/SecurityAndTestimonials";
import { FaqSection } from "@/components/marketing/FaqSection";
import { MarketingBottomCta } from "@/components/marketing/primitives/MarketingPrimitives";

export default function MarketingHomePage() {
  return (
    <MarketingShell>
      {({ openRequestDemo }) => (
        <>
          <HeroSection onRequestDemo={openRequestDemo} />
          <FredHomepageSections />
          <OneFredRolesCarousel />
          <IntegrationsShowcase />
          <SecurityAndTestimonials />
          <FaqSection />
          <MarketingBottomCta
            title="Work, Handled."
            subtitle="Capture knowledge, find answers, create content, and get things done across your apps, all with Fireflies."
            primaryLabel="Get Started"
            primaryHref="/auth/signup"
            secondaryLabel="Request Demo"
            onSecondaryClick={openRequestDemo}
            variant="purple-blue-gradient"
          />
        </>
      )}
    </MarketingShell>
  );
}
