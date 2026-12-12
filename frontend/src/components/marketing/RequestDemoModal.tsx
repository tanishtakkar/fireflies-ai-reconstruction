"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, FileText, Search, Sparkles, X } from "lucide-react";
import { useSubmitDemoRequest, type DemoRequestOut } from "@/hooks/useCompare3Api";

interface RequestDemoModalProps {
  open: boolean;
  onClose: () => void;
}

const CAPABILITIES = [
  { label: "Meeting summaries", icon: <Sparkles className="h-3.5 w-3.5" /> },
  { label: "Interactive transcripts", icon: <FileText className="h-3.5 w-3.5" /> },
  { label: "Search across meetings", icon: <Search className="h-3.5 w-3.5" /> },
  { label: "AI-powered follow-ups", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
] as const;

/**
 * Deep-purple Request Demo modal matching the Fireflies reference (Batch H2),
 * submitting work email to FastAPI POST /api/v1/demo-requests with honest local confirmation.
 */
export function RequestDemoModal({ open, onClose }: RequestDemoModalProps) {
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoRequestOut | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const submitMutation = useSubmitDemoRequest();

  useEffect(() => {
    if (!open) {
      setEmail("");
      setValidationError(null);
      setResult(null);
      return;
    }
    window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setValidationError("Work email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setValidationError("Please enter a valid work email address.");
      return;
    }

    try {
      const res = await submitMutation.mutateAsync({
        email: trimmed,
        source: "landing_modal",
      });
      setResult(res);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Unable to submit demo request. Please try again.",
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-demo-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[560px] rounded-[16px] border border-[#3B247A] bg-[#190A42] px-7 py-8 shadow-[0_28px_90px_rgba(0,0,0,0.7)] sm:px-10 sm:py-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Request Demo modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A89BD4] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="request-demo-title"
          className="text-center text-[22px] font-semibold tracking-[-0.015em] text-white sm:text-[24px]"
        >
          Get a Personalized Demo
        </h2>
        <p className="mx-auto mt-2.5 max-w-[420px] text-center text-[13.5px] leading-relaxed text-[#C8BEE8]">
          See how meetings, AI summaries and follow-ups work in one workspace.
        </p>

        {result ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-[12px] border border-emerald-400/35 bg-emerald-500/15 p-4 text-[13px] leading-relaxed text-emerald-100">
              <div className="font-semibold text-emerald-200">
                {result.already_recorded ? "Demo Request Already Recorded" : "Demo Request Recorded"}
              </div>
              <p className="mt-1 text-[12.5px] text-emerald-100/90">
                <span className="font-medium text-white">{result.email}</span> — {result.message}
              </p>
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[9px] bg-[#7B52F6] px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#6A41E5]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="demo-work-email"
                className="block text-[12.5px] font-medium text-[#E4DDF8]"
              >
                Work Email<span className="ml-0.5 text-rose-400">*</span>
              </label>
              <input
                ref={inputRef}
                id="demo-work-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-[8px] border border-white/20 bg-white px-3.5 py-2.5 text-[14px] text-[#14141A] placeholder-[#8A8A96] shadow-inner focus:border-[#9B7EF5] focus:outline-none focus:ring-2 focus:ring-[#9B7EF5]/50"
              />
            </div>

            {validationError && (
              <div
                role="alert"
                className="rounded-[8px] border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[12px] text-rose-200"
              >
                {validationError}
              </div>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="rounded-[9px] bg-[#7B52F6] px-7 py-2.5 text-[13.5px] font-medium text-white shadow-lg shadow-[#7B52F6]/30 transition-colors hover:bg-[#6A41E5] disabled:opacity-55"
              >
                {submitMutation.isPending ? "Recording..." : "Book Your Demo Now"}
              </button>
            </div>

            <p className="text-center text-[11px] text-[#9E92C4]">
              Local demo request — recorded in SQLite only (no external sales email or booking is sent).
            </p>
          </form>
        )}
      </div>

      {/* Truthful Application Capability Highlights below modal (no fake logos/counts) */}
      <div
        className="mt-5 flex max-w-[560px] flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 text-[12px] text-white/60"
        onClick={(e) => e.stopPropagation()}
      >
        {CAPABILITIES.map((c) => (
          <span key={c.label} className="inline-flex items-center gap-1.5">
            {c.icon}
            <span>{c.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
