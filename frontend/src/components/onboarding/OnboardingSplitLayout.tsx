"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";

interface OnboardingSplitLayoutProps {
  step: 1 | 2 | 3 | 4 | 5;
  onBack?: () => void;
  onClose?: () => void;
  left: ReactNode;
  right: ReactNode;
}

export function OnboardingSplitLayout({
  step,
  onBack,
  onClose,
  left,
  right,
}: OnboardingSplitLayoutProps) {
  const progressPercent = step * 20;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0B0C0E] text-white lg:grid lg:grid-cols-12">
      {/* Top thin violet progress bar (download (2)-(7).png) */}
      <div className="fixed left-0 right-0 top-0 z-30 h-[3px] bg-[#16171E]">
        <div
          className="h-full bg-[#7C5CFF] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={5}
          aria-label={`Onboarding step ${step} of 5`}
        />
      </div>

      {/* Top-right Close (X) button when provided (Step 4 Free-Plan exit) */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close and continue with Free Plan"
          className="fixed right-5 top-5 z-30 rounded-lg p-2 text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      )}

      {/* Left Column — Controls (#0B0C0E) */}
      <div className="flex flex-col px-6 pb-12 pt-8 sm:px-12 lg:col-span-6 lg:px-16 lg:py-10">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go to previous onboarding step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <Link href="/" aria-label="Fireflies homepage">
            <FirefliesLogo size={22} />
          </Link>
        </div>

        <div className="my-auto py-10 lg:py-12">{left}</div>
      </div>

      {/* Right Column — Dynamic Contextual Showcase (#121316) */}
      <div className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden border-t border-[#1B1D24] bg-[#121316] px-6 py-12 lg:col-span-6 lg:min-h-screen lg:border-l lg:border-t-0 lg:px-12">
        {right}
      </div>
    </div>
  );
}
