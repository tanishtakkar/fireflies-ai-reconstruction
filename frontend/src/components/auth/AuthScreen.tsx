"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUp, Lock, Plus, Rocket } from "lucide-react";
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

export function AuthScreen({ mode }: AuthScreenProps) {
  const router = useRouter();
  const { state, signInDemo, updateState } = useWorkspaceState();

  const [ssoOpen, setSsoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [ssoEmail, setSsoEmail] = useState("alex.morgan@demo.fireflies.local");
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

  const handleSsoSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = ssoEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setSsoError("Please enter a valid work email address.");
      return;
    }
    setSsoError(null);
    setSsoOpen(false);
    completeSignIn("sso", trimmed);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] p-4 sm:p-6 lg:p-10">
      <div className="grid w-full max-w-[1160px] grid-cols-1 overflow-hidden rounded-2xl border border-[#20222B] bg-[#111216] shadow-2xl lg:min-h-[680px] lg:grid-cols-2">
        {/* Left Pane — Authentication Controls (download (1).png) */}
        <div className="flex flex-col justify-between border-b border-[#1D1F27] px-7 py-10 sm:px-14 sm:py-12 lg:border-b-0 lg:border-r">
          <div className="mx-auto w-full max-w-[380px]">
            <Link
              href="/"
              aria-label="Back to Fireflies homepage"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#262832] bg-[#17181E] transition-colors hover:border-violet-500/40"
            >
              <FirefliesLogo showWordmark={false} size={22} />
            </Link>

            <h1 className="mt-7 text-[30px] font-semibold leading-[1.18] tracking-tight text-white sm:text-[34px]">
              Get the #1 AI Assistant for Your Meetings
            </h1>

            <p className="mt-5 text-[13px] leading-relaxed text-[#9CA3AF]">
              By clicking &ldquo;Continue&rdquo;, you agree to our{" "}
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="text-violet-400 underline underline-offset-2 hover:text-violet-300"
              >
                Terms of Service
              </button>
              , acknowledge{" "}
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="text-violet-400 underline underline-offset-2 hover:text-violet-300"
              >
                Privacy Policy
              </button>{" "}
              &amp; consent to Fireflies recording and using your voice data to provide Fireflies&apos;
              services.
            </p>

            {/* Demo Auth Notice */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              Local Demo Sign-In (Simulated OAuth Session)
            </div>

            {/* 3 OAuth Demo Buttons */}
            <div className="mt-6 space-y-3">
              {[
                { id: "google" as const, label: "Continue with Google", icon: <GoogleIcon /> },
                { id: "microsoft" as const, label: "Continue with Microsoft", icon: <MicrosoftIcon /> },
                { id: "apple" as const, label: "Continue with Apple", icon: <AppleIcon className="h-4 w-4 text-white" /> },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  disabled={signingInProvider !== null}
                  onClick={() => completeSignIn(btn.id)}
                  className="group relative flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#2A2C35] bg-[#1A1B20] px-4 py-3 text-sm font-medium text-white transition-all hover:border-[#3D404F] hover:bg-[#22242C] disabled:opacity-60"
                >
                  {btn.icon}
                  <span>
                    {signingInProvider === btn.id ? "Signing in (Demo)..." : btn.label}
                  </span>
                  <ArrowRight className="absolute right-4 h-4 w-4 text-[#9CA3AF] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </button>
              ))}
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setSsoOpen(true)}
                className="text-[13px] text-[#D1D5DB] underline underline-offset-4 transition-colors hover:text-white"
              >
                Use Single Sign-On
              </button>
            </div>

            {state.session?.authenticated && (
              <div className="mt-5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-center text-xs text-emerald-300">
                Active demo session: <span className="font-semibold">{state.session.userEmail}</span>{" "}
                —{" "}
                <Link href="/onboarding" className="underline hover:text-emerald-200">
                  Resume Onboarding
                </Link>
              </div>
            )}
          </div>

          {/* Bottom Trust Indicator Footer (download (1).png) */}
          <div className="mt-12 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium tracking-wider text-emerald-400/90">
              <Lock className="h-3.5 w-3.5" />
              <span>SOC 2 TYPE II · GDPR · HIPAA · 256-BIT ENCRYPTION</span>
            </div>
            <p className="mt-1 text-[10px] text-[#6B7280]">
              Visual reference layout · Local demonstration workspace only
            </p>
          </div>
        </div>

        {/* Right Pane — Meeting Showcase + Testimonial (download (1).png) */}
        <div className="ff-auth-stage-bg flex flex-col items-center justify-between px-7 py-12 sm:px-12">
          <div className="my-auto w-full max-w-[390px]">
            {/* Marketing Sync Summary Card */}
            <div className="rounded-2xl border border-[#262834] bg-[#17181E]/95 p-6 shadow-2xl">
              <div className="text-[16px] font-semibold text-white">Marketing Sync</div>
              <div className="mt-0.5 text-xs text-[#6B7280]">Jan 15, 11:30 AM</div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#D1D5DB]">
                <Rocket className="h-3.5 w-3.5 text-pink-400" />
                <span>Priorities:</span>
                <span className="text-indigo-400">00:00 - 10:12</span>
              </div>

              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#D1D5DB]">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B7280]" />
                  <span>Ensure clarity on messaging, target audience, and primary channels</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B5563]" />
                  <span className="h-2.5 w-4/5 rounded-full bg-[#2C2F3A]" />
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B5563]" />
                  <span className="h-2.5 w-3/5 rounded-full bg-[#2C2F3A]" />
                </li>
              </ul>
            </div>

            {/* Overlapping AskFred Prompt Card */}
            <div className="relative -mt-6 mx-auto w-[96%] rounded-xl border border-[#323544] bg-[#1C1E26]/95 p-3.5 shadow-2xl backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#262834]">
                  <SlackIcon className="h-3.5 w-3.5" />
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#262834]">
                  <GmailIcon className="h-3.5 w-3.5" />
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#262834]">
                  <FirefliesLogo showWordmark={false} size={13} />
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-[#E5E7EB]">
                  <Plus className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  <span>List out all the tasks for the new website.</span>
                </div>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#7C5CFF] text-white">
                  <ArrowUp className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-2 h-[1.5px] w-24 rounded-full bg-gradient-to-r from-emerald-400 via-violet-400 to-pink-400" />
            </div>
          </div>

          {/* Testimonial & G2 Review Area (download (1).png) */}
          <div className="mt-10 w-full max-w-[390px] border-t border-[#1D1F28] pt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold tracking-tight text-white">▲ Vercel</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#E5E7EB]">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#FF492C] text-[9px] font-bold text-white">
                  G
                </span>
                4.8 / 5
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#D1D5DB]">
              &ldquo;Fireflies keeps me 100% present in meetings without losing any of the
              details.&rdquo;
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#262834] text-xs font-semibold text-white">
                SB
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Sarup Banskota</div>
                <div className="text-[11px] text-[#6B7280]">Head of Growth</div>
              </div>
            </div>
            <p className="mt-3 text-[10px] text-[#6B7280]">
              Illustrative reference showcase layout for demonstration purposes.
            </p>
          </div>
        </div>
      </div>

      {/* Single Sign-On Demo Modal */}
      <Modal
        open={ssoOpen}
        onClose={() => setSsoOpen(false)}
        title="Single Sign-On (Local Demo)"
        description="Enter any email address to create a local persisted demonstration session."
      >
        <form onSubmit={handleSsoSubmit} className="space-y-4">
          <div>
            <label htmlFor="sso-email" className="block text-xs font-medium text-[#D1D5DB]">
              Work Email
            </label>
            <input
              id="sso-email"
              type="email"
              value={ssoEmail}
              onChange={(e) => setSsoEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-lg border border-[#2C2F3D] bg-[#181920] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-violet-500 focus:outline-none"
            />
            {ssoError && <p className="mt-1.5 text-xs text-rose-400">{ssoError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSsoOpen(false)}
              className="rounded-lg border border-[#2C2F3D] px-4 py-2 text-xs font-medium text-[#D1D5DB] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#7C5CFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B46FF]"
            >
              Continue with Demo SSO →
            </button>
          </div>
        </form>
      </Modal>

      {/* Terms / Privacy Info Modal */}
      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === "terms" ? "Terms of Service (Demo Notice)" : "Privacy Policy (Demo Notice)"}
      >
        <p className="text-xs leading-relaxed text-[#9CA3AF]">
          This application is a local full-stack demonstration reconstruction of Fireflies.ai using
          synthetic data. No real third-party OAuth tokens or external voice recordings are
          collected. Do not upload real confidential or sensitive recordings.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setLegalModal(null)}
            className="rounded-lg bg-[#7C5CFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6B46FF]"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  );
}
