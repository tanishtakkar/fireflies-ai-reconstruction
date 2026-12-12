"use client";

import type { ReactNode } from "react";
import { WorkspaceProvider } from "./WorkspaceProvider";
import { PromoTopBar } from "./PromoTopBar";
import { IconRail } from "./IconRail";
import { WorkspaceSidebar } from "./WorkspaceSidebar";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { GetStartedChecklist } from "./GetStartedChecklist";
import { OnboardingExperienceModals } from "./OnboardingExperienceModals";
import { WorkspaceModals } from "./WorkspaceModals";

/**
 * Reusable authenticated Fireflies 2026 Workspace Shell matching download (8).png.
 */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <WorkspaceProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-[#090909] text-[#F2F2F2]">
        <PromoTopBar />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <IconRail />
          <WorkspaceSidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#0B0B0B]">
            <WorkspaceHeader />
            <main className="relative flex-1 overflow-y-auto pb-16">{children}</main>
          </div>
        </div>
        <GetStartedChecklist />
        <OnboardingExperienceModals />
        <WorkspaceModals />
      </div>
    </WorkspaceProvider>
  );
}
