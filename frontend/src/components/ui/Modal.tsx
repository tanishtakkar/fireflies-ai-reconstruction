"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, description, children, className }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="ff-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className={cn(
          "ff-modal-enter relative w-full max-w-md rounded-2xl border border-[#222222] bg-[#141414] p-6 text-[#F2F2F2] shadow-2xl",
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A0A0A0] transition-colors hover:bg-white/10 hover:text-[#F2F2F2]"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="modal-title" className="pr-8 text-[17px] font-medium tracking-[-0.015em] text-[#F2F2F2]">
          {title}
        </h2>
        {description && <p className="mt-1 text-[13px] text-[#A0A0A0]">{description}</p>}

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
