"use client";

import { Suspense, useState } from "react";
import { AskFredComposer } from "@/components/workspace/AskFredComposer";
import { QuickActionCards } from "@/components/workspace/QuickActionCards";
import { PersonalAssistantBanner } from "@/components/workspace/PersonalAssistantBanner";

function DashboardContent() {
  const [threadActive, setThreadActive] = useState(false);

  return (
    <div
      className={
        threadActive
          ? "flex h-full flex-col overflow-hidden bg-[#111111]"
          : "flex min-h-full flex-col items-center justify-between px-4 pb-20 pt-8 sm:px-8 sm:pb-10 sm:pt-12"
      }
    >
      <div
        className={
          threadActive
            ? "flex h-full w-full flex-col overflow-hidden"
            : "my-auto flex w-full flex-col items-center py-6"
        }
      >
        <AskFredComposer onThreadActiveChange={setThreadActive} />
        {!threadActive && <QuickActionCards />}
      </div>

      {!threadActive && (
        <div className="mt-8 flex w-full justify-center pb-16 lg:pb-10">
          <PersonalAssistantBanner />
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full items-center justify-center text-xs text-[#A0A0A0]">
          Loading workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
