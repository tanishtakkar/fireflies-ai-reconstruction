import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { LOCALE_META } from "@/i18n/config";
import { LocaleProvider } from "@/i18n/LocaleContext";
import { loadMessages } from "@/i18n/messages";
import { resolveServerLocale } from "@/i18n/request";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fireflies.ai — Meeting Notes & AI Workspace",
  description: "Fireflies-inspired meeting intelligence, transcription, search, and AI workspace.",
  icons: {
    icon: [
      { url: "/brand/brand-mark.webp", type: "image/webp" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/brand/brand-mark.webp",
    apple: "/brand/brand-mark.webp",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await resolveServerLocale();
  const messages = await loadMessages(locale);
  const dir = LOCALE_META[locale].dir;

  return (
    <html lang={locale} dir={dir} className={inter.variable}>
      <body className="min-h-screen font-sans antialiased">
        <LocaleProvider initialLocale={locale} initialMessages={messages}>
          <QueryProvider>{children}</QueryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
