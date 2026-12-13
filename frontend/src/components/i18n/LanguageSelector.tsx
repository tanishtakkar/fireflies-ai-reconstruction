"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import { LOCALES, LOCALE_META, type AppLocale } from "@/i18n/config";
import { useAppLocale } from "@/i18n/LocaleContext";

interface LanguageSelectorProps {
  variant?: "dropdown" | "footer" | "compact";
  align?: "left" | "right";
  theme?: "dark" | "light";
  className?: string;
}

export function LanguageSelector({
  variant = "dropdown",
  align = "right",
  theme = "dark",
  className = "",
}: LanguageSelectorProps) {
  const { locale, meta, isSwitching, setLocale } = useAppLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filteredLocales = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCALES;
    return LOCALES.filter((code) => {
      const m = LOCALE_META[code];
      return (
        m.nativeName.toLowerCase().includes(q) ||
        m.englishName.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const handleSelect = (code: AppLocale) => {
    setOpen(false);
    setQuery("");
    void setLocale(code);
  };

  if (variant === "footer") {
    return (
      <div
        role="group"
        aria-label="Language"
        data-testid="footer-language-selector"
        className={`flex flex-wrap items-center justify-center gap-2 text-xs ${className}`}
      >
        {LOCALES.map((code, idx) => {
          const item = LOCALE_META[code];
          const active = locale === code;
          return (
            <span key={code} className="inline-flex items-center gap-2">
              <button
                type="button"
                data-testid={`lang-option-${code}`}
                aria-pressed={active}
                disabled={isSwitching}
                onClick={() => handleSelect(code)}
                className={`transition-colors ${
                  active
                    ? "font-semibold text-white"
                    : "text-[#8A8E9E] hover:text-white"
                }`}
              >
                {item.nativeName}
              </button>
              {idx < LOCALES.length - 1 && (
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
              )}
            </span>
          );
        })}
      </div>
    );
  }

  const isLight = theme === "light";

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        data-testid="language-selector-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${meta.nativeName}`}
        disabled={isSwitching}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          isLight
            ? "border-black/10 bg-black/[0.03] text-[#111827] hover:bg-black/[0.06]"
            : "border-white/10 bg-white/[0.04] text-[#D8D8E0] hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 opacity-80" />
        {variant !== "compact" && <span>{meta.nativeName}</span>}
        {variant === "compact" && <span className="uppercase">{meta.code}</span>}
        <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          data-testid="language-selector-menu"
          className={`absolute z-[70] mt-1.5 w-56 rounded-xl border p-1.5 shadow-2xl ${
            align === "right" ? "right-0" : "left-0"
          } ${
            isLight
              ? "border-black/10 bg-white text-[#111827]"
              : "border-white/12 bg-[#141418] text-[#F2F2F5]"
          }`}
        >
          <div
            className={`mb-1.5 flex items-center gap-1.5 rounded-lg border px-2 py-1 ${
              isLight ? "border-black/10 bg-black/[0.03]" : "border-white/10 bg-white/[0.04]"
            }`}
          >
            <Search className="h-3.5 w-3.5 opacity-55" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language..."
              aria-label="Search language"
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <div className="max-h-56 space-y-0.5 overflow-y-auto">
            {filteredLocales.map((code) => {
              const item = LOCALE_META[code];
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-testid={`lang-menu-option-${code}`}
                  onClick={() => handleSelect(code)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? isLight
                        ? "bg-[#7045EA]/10 font-semibold text-[#5B35D5]"
                        : "bg-[#7045EA]/20 font-semibold text-white"
                      : isLight
                        ? "hover:bg-black/[0.04]"
                        : "text-[#C8C8D4] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="flex flex-col">
                    <span>{item.nativeName}</span>
                    {item.englishName !== item.nativeName && (
                      <span className="text-[10px] opacity-60">{item.englishName}</span>
                    )}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-[#7045EA]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
