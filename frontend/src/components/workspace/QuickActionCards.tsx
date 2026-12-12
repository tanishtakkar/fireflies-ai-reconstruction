"use client";

import Link from "next/link";
import { CloudUpload } from "lucide-react";
import { GmailIcon, GoogleMeetIcon, SlackIcon, ZoomIcon } from "@/components/ui/BrandIcons";
import { useWorkspace } from "./WorkspaceProvider";

/**
 * Exact 4 Quick-Action Cards from download (8).png:
 * 1. Connect Gmail (Sort & draft replies) -> /integrations/gmail
 * 2. Connect your tools (Let Fred do more) -> /integrations
 * 3. Connect Zoom (Capture every call) -> /integrations/zoom
 * 4. Upload recording (Get instant AI notes) -> /meetings/import
 */
export function QuickActionCards() {
  const { state } = useWorkspace();

  const cards = [
    {
      title: "Connect Gmail",
      description: "Sort & draft replies",
      href: "/integrations/gmail",
      connected: state.connectedIntegrations.includes("gmail"),
      icon: (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#202020]">
          <GmailIcon className="h-4 w-4" />
        </span>
      ),
    },
    {
      title: "Connect your tools",
      description: "Let Fred do more",
      href: "/integrations",
      connected: state.connectedIntegrations.length >= 2,
      icon: (
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#202020]">
            <SlackIcon className="h-3.5 w-3.5" />
          </span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#202020]">
            <GoogleMeetIcon className="h-3.5 w-3.5" />
          </span>
        </span>
      ),
    },
    {
      title: "Connect Zoom",
      description: "Capture every call",
      href: "/integrations/zoom",
      connected: state.connectedIntegrations.includes("zoom"),
      icon: (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#202020]">
          <ZoomIcon className="h-4 w-4" />
        </span>
      ),
    },
    {
      title: "Upload recording",
      description: "Get instant AI notes",
      href: "/meetings/import",
      connected: false,
      icon: (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
          <CloudUpload className="h-4 w-4" />
        </span>
      ),
    },
  ];

  return (
    <div className="mt-4 grid w-full max-w-[600px] grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.title}
          href={card.href}
          className="group flex flex-col justify-between rounded-xl border border-[#242424] bg-[#161616] p-3.5 transition-colors hover:border-[#333333] hover:bg-[#1B1B1B]"
        >
          <div className="flex items-center justify-between gap-2">
            {card.icon}
            {card.connected && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-emerald-300">
                Demo On
              </span>
            )}
          </div>
          <div className="mt-4">
            <div className="text-[13px] font-medium tracking-[-0.01em] text-[#F2F2F2] group-hover:text-white">
              {card.title}
            </div>
            <div className="mt-0.5 text-[11.5px] text-[#808080]">{card.description}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
