"use client";

import { ArrowRight } from "lucide-react";
import { GoogleMeetIcon, SlackIcon } from "@/components/ui/BrandIcons";
import { FredMascot } from "@/components/ui/FredMascot";

/**
 * Exact 12 role options from download (3).png
 */
export const ROLE_OPTIONS = [
  "Sales",
  "Product / Design",
  "Engineering",
  "Marketing",
  "Recruiting / HR",
  "Customer Success / Support",
  "Finance",
  "Executive",
  "Healthcare",
  "Student",
  "Freelancer",
  "Other",
] as const;

const TITLES_BY_ROLE: Record<string, string[]> = {
  Engineering: [
    "Software Engineer / Software Developer",
    "Engineering Manager",
    "Technical Lead",
    "Head of Engineering / CTO",
    "Other",
  ],
  Sales: ["Account Executive", "SDR / BDR", "Sales Manager", "VP of Sales", "Other"],
  "Product / Design": ["Product Manager", "Product Designer", "UX Researcher", "Head of Product", "Other"],
  Marketing: ["Growth Marketer", "Content Strategist", "Product Marketing Manager", "CMO", "Other"],
  "Recruiting / HR": ["Technical Recruiter", "People Partner", "Talent Lead", "Head of People", "Other"],
  "Customer Success / Support": ["Customer Success Manager", "Solutions Engineer", "Support Lead", "Other"],
  Finance: ["Financial Analyst", "Controller", "FP&A Manager", "CFO", "Other"],
  Executive: ["Founder / CEO", "COO", "Chief of Staff", "Managing Partner", "Other"],
  Healthcare: ["Clinician", "Healthcare Operations", "Medical Researcher", "Other"],
  Student: ["Undergraduate", "Graduate / PhD", "Research Assistant", "Other"],
  Freelancer: ["Independent Consultant", "Agency Owner", "Contractor", "Other"],
  Other: ["Operations Manager", "Project Manager", "Team Lead", "Other"],
};

interface Step3RoleTitleProps {
  role: string | null;
  jobTitle: string | null;
  onSelectRole: (role: string) => void;
  onSelectTitle: (title: string) => void;
  onContinue: () => void;
}

export function Step3RoleTitleLeft({
  role,
  jobTitle,
  onSelectRole,
  onSelectTitle,
  onContinue,
}: Step3RoleTitleProps) {
  const titles = role ? (TITLES_BY_ROLE[role] ?? TITLES_BY_ROLE.Other ?? []) : [];

  return (
    <div className="max-w-[490px]">
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
        Let&apos;s customize your experience
      </h1>

      {/* Step 3a (download (3).png) -> Step 3b inline transition (download (4).png) */}
      {!role ? (
        <div className="mt-7">
          <div className="text-xs font-medium text-[#D1D5DB]">What&apos;s your role?</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onSelectRole(option)}
                className="rounded-lg border border-[#262833] bg-[#15161B] px-3.5 py-2 text-xs font-medium text-[#E5E7EB] transition-colors hover:border-violet-500/60 hover:bg-[#1C1A2E] hover:text-white"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-7 space-y-6">
          {/* Collapsed Role Dropdown (download (4).png) */}
          <div>
            <label htmlFor="selected-role" className="block text-xs font-medium text-[#D1D5DB]">
              What&apos;s your role?
            </label>
            <select
              id="selected-role"
              value={role}
              onChange={(e) => onSelectRole(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#262833] bg-[#15161B] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* Role-specific Job Title Chips (download (4).png) */}
          <div>
            <div className="text-xs font-medium text-[#D1D5DB]">What&apos;s your title?</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {titles.map((t) => {
                const isSelected = jobTitle === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onSelectTitle(t)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-violet-500 bg-[#1B1633] text-white"
                        : "border-[#262833] bg-[#15161B] text-[#E5E7EB] hover:border-violet-500/50 hover:bg-[#1A1B24]"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7C4DFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6B3BF5]"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Step3RoleTitleRight({ role }: { role: string | null }) {
  const heading =
    role === "Engineering"
      ? "Sprint Planning Sync"
      : role === "Sales"
        ? "Enterprise Discovery Call"
        : "Marketing Sync";

  return (
    <div className="relative w-full max-w-[360px]">
      <div className="rounded-2xl border border-[#23252F] bg-[#15161B] p-6 shadow-2xl">
        <div className="flex items-center gap-2.5">
          <GoogleMeetIcon className="h-4 w-4" />
          <div>
            <div className="text-sm font-semibold text-white">{heading}</div>
            <div className="text-[11px] text-[#6B7280]">Nov 11, 11:30 AM</div>
          </div>
        </div>

        <div className="mt-5 text-xs font-medium text-[#D1D5DB]">Priorities</div>
        <ul className="mt-2.5 space-y-2.5 text-xs text-[#D1D5DB]">
          <li className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B7280]" />
            <span>Q4 Campaigns: Finalize on the creative ads</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B5563]" />
            <span className="h-2.5 w-4/5 rounded-full bg-[#242630]" />
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B5563]" />
            <span className="h-2.5 w-3/5 rounded-full bg-[#242630]" />
          </li>
        </ul>

        <div className="mt-5 text-xs font-medium text-[#D1D5DB]">Action items</div>
        <div className="mt-2.5 space-y-2 text-xs text-[#9CA3AF]">
          <div>Plan content calendar for Jan</div>
          <div className="flex items-center justify-between">
            <span>Share timelines</span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#262834] bg-[#1B1D25] px-2 py-1 text-[11px] text-[#D1D5DB]">
              <SlackIcon className="h-3 w-3" />
              Slack
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -bottom-6 right-0 sm:-right-6">
        <FredMascot pose="laptop" className="h-24 w-24" />
      </div>
    </div>
  );
}
