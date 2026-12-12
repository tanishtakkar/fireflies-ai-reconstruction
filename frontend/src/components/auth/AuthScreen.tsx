"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  FileText,
  Lock,
  Plus,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import {
  AppleIcon,
  GmailIcon,
  GoogleIcon,
  MicrosoftIcon,
  SlackIcon,
} from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";
import { useWorkspaceState, type DemoAuthProvider } from "@/lib/workspace-store";

interface AuthScreenProps {
  mode: "login" | "signup";
}

const CAPABILITY_HIGHLIGHTS = [
  { label: "Meeting summaries", icon: <Sparkles className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "Interactive transcripts", icon: <FileText className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "Search across meetings", icon: <Search className="h-3.5 w-3.5 text-[#A88BFF]" /> },
  { label: "AI-powered follow-ups", icon: <CheckCircle2 className="h-3.5 w-3.5 text-[#A88BFF]" /> },
] as const;

/**
 * Full-viewport 55/45 split-screen Authentication experience matching the Fireflies reference
 * while preserving honest local demo session semantics (no fake OAuth or certifications).
 */
export function AuthScreen({ mode }: AuthScreenProps) {
  const router = useRouter();
  const { signInDemo, updateState } = useWorkspaceState();

  const [ssoOpen, setSsoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [ssoEmail, setSsoEmail] = useState("");
  const [ssoError, setSsoError] = useState<string | null>(null);
  const [signingInProvider, setSigningInProvider] = useState<DemoAuthProvider | null>(null);

  const completeSignIn = (provider: DemoAuthProvider, email?: string) => {
    setSigningInProvider(provider);
    const updated = signInDemo(provider, email);
    if (mode === "signup" && updated.onboardingCompleted) {
      updateState((prev) => ({
        ...prev,
        onboardingStep: 1,
        onboardingCompleted: false,
      }));
      router.push("/onboarding");
      return;
    }
    const destination =
      mode === "login" && updated.onboardingCompleted ? "/dashboard" : "/onboarding";
    router.push(destination);
  };

  const handleSsoDemoContinue = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = ssoEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setSsoError("Please enter a valid work email address.");
      return;
    }
    setSsoError(null);
    setSsoOpen(false);
    completeSignIn("sso", trimmed);
  };

  return (
    <div className="flex min-h-screen w-full items-stretch justify-center bg-[#070709] p-2.5 sm:p-4">
      <div className="grid min-h-[calc(100vh-20px)] w-full max-w-[1460px] grid-cols-1 overflow-hidden rounded-[20px] border border-[#222228] bg-[#111114] shadow-2xl sm:min-h-[calc(100vh-32px)] lg:grid-cols-[55fr_45fr]">
        {/* =============================================================== */}
        {/* LEFT PANEL (~55%) — Official Brand, Heading, Consent, Sign-In   */}
        {/* =============================================================== */}
        <div className="flex flex-col justify-between border-b border-[#1E1E24] bg-[#111114] px-6 py-8 sm:px-14 sm:py-12 lg:border-b-0 lg:border-r lg:px-20 lg:py-14">
          {/* Top Brand Mark */}
          <div>
            <Link
              href="/"
              aria-label="Back to Fireflies homepage"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#26262E] bg-[#18181D] transition-colors hover:border-[#7045EA]/50"
            >
              <FirefliesLogo showWordmark={false} size={24} />
            </Link>
          </div>

          {/* Main Centered Auth Block */}
          <div className="my-auto w-full max-w-[460px] py-10">
            <h1 className="text-[30px] font-medium leading-[1.16] tracking-[-0.025em] text-[#F4F4F6] sm:text-[38px] lg:text-[40px]">
              Get the #1 AI Assistant for Your Meetings
            </h1>

            <p className="mt-5 text-[13.5px] leading-relaxed text-[#9A9AA6]">
              By clicking &ldquo;Continue&rdquo;, you agree to our{" "}
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="text-[#A88BFF] underline underline-offset-2 transition-colors hover:text-white"
              >
                Terms of Service
              </button>{" "}
              and acknowledge our{" "}
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="text-[#A88BFF] underline underline-offset-2 transition-colors hover:text-white"
              >
                Privacy Policy
              </button>{" "}
              for this local meeting-assistant demonstration workspace.
            </p>

            {/* Three Spacious Full-Width Provider Sign-In Buttons */}
            <div className="mt-8 space-y-3.5">
              {(
                [
                  { id: "google" as const, label: "Continue with Google", icon: <GoogleIcon /> },
                  { id: "microsoft" as const, label: "Continue with Microsoft", icon: <MicrosoftIcon /> },
                  {
                    id: "apple" as const,
                    label: "Continue with Apple",
                    icon: <AppleIcon className="h-[18px] w-[18px] text-white" />,
                  },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  disabled={signingInProvider !== null}
                  onClick={() => completeSignIn(btn.id)}
                  className="group relative flex h-12 w-full items-center justify-center gap-3 rounded-[10px] border border-[#2B2B33] bg-[#1B1B20] px-5 text-[14px] font-medium text-[#F2F2F5] transition-all hover:border-[#3E3E4A] hover:bg-[#23232A] disabled:opacity-60"
                >
                  {btn.icon}
                  <span>
                    {signingInProvider === btn.id ? "Starting demo session..." : btn.label}
                  </span>
                  <ArrowRight className="absolute right-4 h-4 w-4 text-[#8A8A96] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </button>
              ))}
            </div>

            {/* Single Sign-On Link */}
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setSsoError(null);
                  setSsoOpen(true);
                }}
                className="text-[13.5px] font-medium text-[#C8C8D2] underline decoration-[#585866] underline-offset-4 transition-colors hover:text-white"
              >
                Use Single Sign-On
              </button>
            </div>

            {/* Discreet Honest Local Demo Notice */}
            <p className="mt-5 text-center text-[11.5px] text-[#7A7A86]">
              Local demonstration sign-in (simulated OAuth session — no external identity provider is contacted).
            </p>
          </div>

          {/* Bottom Honest Privacy / Workspace Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4 text-[11.5px] text-[#7F8C86] lg:justify-start">
            <Lock className="h-3.5 w-3.5 text-emerald-400/80" />
            <span>Local SQLite workspace · Free-plan demo · Synthetic sample data</span>
          </div>
        </div>

        {/* =============================================================== */}
        {/* RIGHT PANEL (~45%) — Spacious Product Preview & Capabilities    */}
        {/* =============================================================== */}
        <div
          className="relative flex flex-col justify-between overflow-hidden px-6 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16"
          style={{
            background:
              "radial-gradient(ellipse 90% 55% at 75% 32%, rgba(112, 69, 234, 0.22) 0%, rgba(28, 16, 56, 0.25) 45%, #09090D 85%)",
          }}
        >
          <div className="hidden lg:block" />

          {/* Large Readable Meeting Summary / Task Preview Card */}
          <div className="mx-auto my-auto w-full max-w-[490px] py-4">
            <div className="relative">
              {/* Main Meeting Summary Card */}
              <div className="rounded-[18px] border border-white/[0.1] bg-[#17171C]/95 p-6 pb-16 shadow-[0_24px_70px_rgba(0,0,0,0.6)] sm:p-7 sm:pb-20">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[17px] font-medium text-[#F4F4F6]">Marketing Sync</div>
                    <div className="mt-1 text-[12.5px] text-[#8E8E9A]">Jan 15, 11:30 AM</div>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-[#9A9AA6]">
                    Workspace Preview
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-2 text-[13.5px] font-medium">
                  <Rocket className="h-4 w-4 text-rose-400" />
                  <span className="text-[#E5E5EC]">Priorities:</span>
                  <span className="font-mono text-[13px] text-[#8FA8FF]">00:00 - 10:12</span>
                </div>

                <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-[#C4C4CE]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7A7A88]" />
                    <span>Ensure clarity on messaging, target audience, and primary channels</span>
                  </li>
                  {/* Subtle supporting progress bars matching reference */}
                  <li className="flex items-center gap-2.5 pt-1">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525E]" />
                    <span className="h-2.5 w-[76%] rounded-full bg-white/[0.08]" />
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525E]" />
                    <span className="h-2.5 w-[56%] rounded-full bg-white/[0.08]" />
                  </li>
                </ul>
              </div>

              {/* Overlapping Floating Assistant Composer Preview */}
              <div className="relative z-10 -mt-10 mx-2 rounded-[16px] border border-white/[0.14] bg-[#1C1B24]/95 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:mx-3 sm:p-4.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-white/10 bg-[#252430]">
                      <SlackIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-white/10 bg-[#252430]">
                      <GmailIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-white/10 bg-[#252430]">
                      <FirefliesLogo showWordmark={false} size={15} />
                    </span>
                  </div>
                  <span className="text-[10px] text-[#7E7E8C]">Illustrative preview</span>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2 text-[13.5px] text-[#D8D8E2]">
                    <Plus className="h-4 w-4 shrink-0 text-[#8E8E9A]" />
                    <span className="truncate">List out all the tasks for the new website.</span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#7C52F6] text-white shadow-md shadow-[#7C52F6]/35"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 h-0.5 w-1/2 rounded-full bg-gradient-to-r from-[#7C52F6]/70 via-pink-500/50 to-transparent" />
              </div>
            </div>
          </div>

          {/* Bottom Truthful Capability Showcase (replaces fake Vercel/4.8 claims) */}
          <div className="mx-auto mt-8 w-full max-w-[490px] border-t border-white/[0.08] pt-6">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9A]">
              Included in this workspace
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CAPABILITY_HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[12.5px] text-[#D4D4DE]"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Honest Single Sign-On Dialog */}
      <Modal
        open={ssoOpen}
        onClose={() => setSsoOpen(false)}
        title="Single Sign-On (Local Demo)"
        description="Enterprise SAML / OIDC SSO is not connected in this local demonstration workspace."
      >
        <form onSubmit={handleSsoDemoContinue} className="space-y-4 text-[13px]">
          <div className="rounded-[10px] border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-[12px] text-amber-200">
            Live enterprise identity providers (Okta, Azure AD, OneLogin) are unavailable here. You
            can optionally enter a demo email below to start a local simulated workspace session.
          </div>
          <div>
            <label htmlFor="sso-email-input" className="block text-[12px] font-medium text-[#D4D4DC]">
              Work Email (Demo)
            </label>
            <input
              id="sso-email-input"
              type="email"
              value={ssoEmail}
              onChange={(e) => {
                setSsoEmail(e.target.value);
                if (ssoError) setSsoError(null);
              }}
              placeholder="alex.morgan@demo.fireflies.local"
              className="mt-1.5 w-full rounded-[9px] border border-[#2A2A32] bg-[#0E0E11] px-3.5 py-2 text-white placeholder-[#6B6B76] focus:border-[#7045EA] focus:outline-none"
            />
          </div>
          {ssoError && (
            <div role="alert" className="text-[12px] text-rose-300">
              {ssoError}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSsoOpen(false)}
              className="rounded-[9px] border border-[#2A2A32] px-4 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
            >
              Continue with Local Demo
            </button>
          </div>
        </form>
      </Modal>

      {/* Working Terms of Service / Privacy Policy Modals */}
      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === "terms" ? "Terms of Service (Demo Workspace)" : "Privacy Policy (Demo Workspace)"}
      >
        <div className="space-y-3 text-[13px] leading-relaxed text-[#B8B8C4]">
          {legalModal === "terms" ? (
            <>
              <p>
                This application is an independent, full-stack Fireflies-inspired demonstration
                workspace powered by FastAPI and local SQLite storage.
              </p>
              <p>
                Authentication controls create a local demonstration session only. Do not upload
                confidential or production recordings.
              </p>
            </>
          ) : (
            <>
              <p>
                Workspace transcripts, summaries, tasks, and preferences are stored locally in the
                application&apos;s SQLite database. No external OAuth provider or third-party CRM is
                accessed without explicit backend configuration.
              </p>
              <p>
                AskFred conversational requests use the backend-configured AI provider solely to
                answer your workspace queries.
              </p>
            </>
          )}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8]"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
