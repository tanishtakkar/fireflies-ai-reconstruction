"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight, Lock } from "lucide-react";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";
import { FirefliesLogo } from "@/components/ui/FirefliesLogo";
import { AppleIcon, GoogleIcon, MicrosoftIcon } from "@/components/ui/BrandIcons";
import { Modal } from "@/components/ui/Modal";
import { useWorkspaceState, type DemoAuthProvider } from "@/lib/workspace-store";
import { authApi } from "@/lib/api-client";
import { AuthProductShowcase } from "./AuthProductShowcase";

interface AuthScreenProps {
  mode: "login" | "signup";
}

/**
 * Full-viewport 55/45 split-screen Authentication experience matching the Fireflies reference
 * while preserving honest local demo session semantics (no fake OAuth or certifications).
 */
export function AuthScreen({ mode }: AuthScreenProps) {
  const t = useTranslations("auth");
  const router = useRouter();
  const { signInDemo, updateState } = useWorkspaceState();

  const [ssoOpen, setSsoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [ssoEmail, setSsoEmail] = useState("");
  const [ssoError, setSsoError] = useState<string | null>(null);
  const [signingInProvider, setSigningInProvider] = useState<DemoAuthProvider | null>(null);

  const completeSignIn = async (provider: DemoAuthProvider, email?: string) => {
    setSigningInProvider(provider);
    const updated = signInDemo(provider, email);
    try {
      await authApi.demoLogin({
        email: email ?? updated.session?.userEmail ?? "alex.morgan@demo.fireflies.local",
        display_name: updated.session?.userName ?? "Alex Morgan",
        provider,
      });
    } catch {
      setSigningInProvider(null);
      return;
    }

    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const nextParam = params?.get("next");
    const safeNext =
      nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/admin")
        ? nextParam
        : null;

    if (mode === "signup" && updated.onboardingCompleted) {
      updateState((prev) => ({
        ...prev,
        onboardingStep: 1,
        onboardingCompleted: false,
      }));
      router.push(safeNext ?? "/onboarding");
      return;
    }
    const destination =
      safeNext ?? (mode === "login" && updated.onboardingCompleted ? "/dashboard" : "/onboarding");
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
          {/* Top Brand Mark + Language Selector */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Back to Fireflies homepage"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#26262E] bg-[#18181D] transition-colors hover:border-[#7045EA]/50"
            >
              <FirefliesLogo showWordmark={false} size={24} />
            </Link>
            <LanguageSelector variant="dropdown" align="right" />
          </div>

          {/* Main Centered Auth Block */}
          <div className="my-auto w-full max-w-[460px] py-10">
            <h1 className="text-[30px] font-medium leading-[1.16] tracking-[-0.025em] text-[#F4F4F6] sm:text-[38px] lg:text-[40px]">
              {t("heading")}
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
                  { id: "google" as const, label: t("continueGoogle"), icon: <GoogleIcon /> },
                  { id: "microsoft" as const, label: t("continueMicrosoft"), icon: <MicrosoftIcon /> },
                  {
                    id: "apple" as const,
                    label: t("continueApple"),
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
                {t("useSso")}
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
        {/* RIGHT PANEL (~45%) — Interactive Cursor-Responsive Showcase     */}
        {/* =============================================================== */}
        <AuthProductShowcase />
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
