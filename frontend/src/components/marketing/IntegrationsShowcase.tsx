"use client";

import { useEffect, useState, type CSSProperties, type ComponentType } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Zap } from "lucide-react";
import {
  AirtableIcon,
  AsanaIcon,
  AshbyIcon,
  ClaudeIcon,
  ClickUpIcon,
  DiscordIcon,
  DropboxIcon,
  GmailIcon,
  GoogleDocsIcon,
  GoogleDriveIcon,
  GoogleMeetIcon,
  GreenhouseIcon,
  HubSpotIcon,
  JiraIcon,
  LinearIcon,
  MicrosoftTeamsIcon,
  MicrosoftWordIcon,
  MondayIcon,
  NotionIcon,
  OutlookIcon,
  SalesforceIcon,
  SkypeIcon,
  SlackIcon,
  TelegramIcon,
  TodoistIcon,
  VercelIcon,
  WhatsAppIcon,
  ZapierIcon,
  ZoomIcon,
} from "@/components/ui/BrandIcons";

interface IconComponentProps {
  className?: string;
}

interface IntegrationCategory {
  id: string;
  title: string;
  description: string;
  logos: Array<{
    name: string;
    Icon: ComponentType<IconComponentProps>;
  }>;
}

interface EcoTile {
  id: string;
  name: string;
  Icon: ComponentType<IconComponentProps>;
  wide?: boolean;
}

const INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  {
    id: "meetings",
    title: "Meetings",
    description:
      "Notes from every call on Zoom, Google Meet, Microsoft Teams, and more.",
    logos: [
      { name: "Google Meet", Icon: GoogleMeetIcon },
      { name: "Zoom", Icon: ZoomIcon },
    ],
  },
  {
    id: "email",
    title: "Email",
    description:
      "Connect Gmail or Outlook. Fred sorts your inbox and drafts replies and follow-ups.",
    logos: [
      { name: "Gmail", Icon: GmailIcon },
      { name: "Outlook", Icon: OutlookIcon },
    ],
  },
  {
    id: "collaboration",
    title: "Collaboration",
    description:
      "Bring Fireflies context into the tools your team already uses, like Slack and Notion.",
    logos: [
      { name: "Slack", Icon: SlackIcon },
      { name: "Notion", Icon: NotionIcon },
    ],
  },
  {
    id: "crm",
    title: "CRM",
    description:
      "Sync sales calls and deal updates to HubSpot, Salesforce, and 25+ CRMs.",
    logos: [
      { name: "HubSpot", Icon: HubSpotIcon },
      { name: "Salesforce", Icon: SalesforceIcon },
    ],
  },
  {
    id: "project-management",
    title: "Project Management",
    description:
      "Turn action items into tasks in 15+ tools, including Jira, Asana, and Trello.",
    logos: [
      { name: "Jira", Icon: JiraIcon },
      { name: "Asana", Icon: AsanaIcon },
    ],
  },
  {
    id: "ats",
    title: "ATS",
    description:
      "Send interview notes and scorecards to Ashby, Greenhouse, and Gem, and more.",
    logos: [
      { name: "Greenhouse", Icon: GreenhouseIcon },
      { name: "Ashby", Icon: AshbyIcon },
    ],
  },
];

const MARQUEE_ROW_1: EcoTile[] = [
  { id: "asana", name: "Asana", Icon: AsanaIcon, wide: true },
  { id: "clickup", name: "ClickUp", Icon: ClickUpIcon },
  { id: "salesforce", name: "Salesforce", Icon: SalesforceIcon },
  { id: "airtable", name: "Airtable", Icon: AirtableIcon },
  { id: "greenhouse", name: "Greenhouse", Icon: GreenhouseIcon },
  { id: "monday", name: "Monday", Icon: MondayIcon },
  { id: "teams", name: "Microsoft Teams", Icon: MicrosoftTeamsIcon },
  { id: "claude", name: "Claude", Icon: ClaudeIcon },
  { id: "zoom", name: "Zoom", Icon: ZoomIcon, wide: true },
  { id: "gmeet", name: "Google Meet", Icon: GoogleMeetIcon },
  { id: "dropbox", name: "Dropbox", Icon: DropboxIcon },
  { id: "ashby", name: "Ashby", Icon: AshbyIcon },
  { id: "gdrive", name: "Google Drive", Icon: GoogleDriveIcon },
  { id: "gmail", name: "Gmail", Icon: GmailIcon },
];

const MARQUEE_ROW_2: EcoTile[] = [
  { id: "jira", name: "Jira", Icon: JiraIcon },
  { id: "hubspot", name: "HubSpot", Icon: HubSpotIcon },
  { id: "todoist", name: "Todoist", Icon: TodoistIcon },
  { id: "zapier", name: "Zapier", Icon: ZapierIcon, wide: true },
  { id: "notion", name: "Notion", Icon: NotionIcon },
  { id: "discord", name: "Discord", Icon: DiscordIcon },
  { id: "linear", name: "Linear", Icon: LinearIcon, wide: true },
  { id: "vercel", name: "Vercel", Icon: VercelIcon },
  { id: "slack", name: "Slack", Icon: SlackIcon },
  { id: "outlook", name: "Outlook", Icon: OutlookIcon },
  { id: "asana2", name: "Asana", Icon: AsanaIcon },
  { id: "gdrive2", name: "Google Drive", Icon: GoogleDriveIcon },
  { id: "salesforce2", name: "Salesforce", Icon: SalesforceIcon },
  { id: "airtable2", name: "Airtable", Icon: AirtableIcon },
];

const MARQUEE_ROW_3: EcoTile[] = [
  { id: "skype", name: "Skype", Icon: SkypeIcon },
  { id: "word", name: "Microsoft Word", Icon: MicrosoftWordIcon, wide: true },
  { id: "telegram", name: "Telegram", Icon: TelegramIcon },
  { id: "slack3", name: "Slack", Icon: SlackIcon },
  { id: "gdocs", name: "Google Docs", Icon: GoogleDocsIcon },
  { id: "whatsapp", name: "WhatsApp", Icon: WhatsAppIcon },
  { id: "notion3", name: "Notion", Icon: NotionIcon },
  { id: "dropbox3", name: "Dropbox", Icon: DropboxIcon },
  { id: "skype3", name: "Skype", Icon: SkypeIcon },
  { id: "gmail3", name: "Gmail", Icon: GmailIcon, wide: true },
  { id: "jira3", name: "Jira", Icon: JiraIcon },
  { id: "teams3", name: "Microsoft Teams", Icon: MicrosoftTeamsIcon },
  { id: "hubspot3", name: "HubSpot", Icon: HubSpotIcon },
  { id: "zoom3", name: "Zoom", Icon: ZoomIcon },
];

function MarqueeTileList({ items, copyKey }: { items: EcoTile[]; copyKey: string }) {
  return (
    <div className="flex shrink-0 items-center gap-3 pr-3 sm:gap-3.5 sm:pr-3.5">
      {items.map((item) => {
        const Icon = item.Icon;
        return (
          <div
            key={`${copyKey}-${item.id}`}
            title={item.name}
            data-provider={item.name}
            className={`flex h-14 items-center justify-center rounded-[14px] border border-white/[0.14] bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm sm:h-[62px] ${
              item.wide ? "w-[100px] sm:w-[116px]" : "w-14 sm:w-[64px]"
            }`}
          >
            <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
        );
      })}
    </div>
  );
}

function MarqueeRow({
  items,
  direction,
  durationSec,
  rowIndex,
}: {
  items: EcoTile[];
  direction: "ltr" | "rtl";
  durationSec: number;
  rowIndex: number;
}) {
  const trackStyle = {
    "--marquee-duration": `${durationSec}s`,
  } as CSSProperties;

  return (
    <div className="overflow-hidden">
      <div
        data-testid={`marquee-track-${rowIndex}`}
        data-direction={direction}
        className={`flex w-max items-center ${
          direction === "ltr" ? "ff-marquee-right" : "ff-marquee-left"
        }`}
        style={trackStyle}
      >
        <MarqueeTileList items={items} copyKey="a" />
        <MarqueeTileList items={items} copyKey="b" />
      </div>
    </div>
  );
}

export function IntegrationsShowcase() {
  const t = useTranslations("homepage");
  const [pageHidden, setPageHidden] = useState(false);

  useEffect(() => {
    const handleVisibility = () => {
      setPageHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return (
    <>
      {/* 7. WORKS WITH THE TOOLS YOU ALREADY USE + ANIMATED INTEGRATION ECOSYSTEM */}
      <section id="integrations" className="bg-[#050507] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-[1160px]">
          {/* Centred Heading & Subtitle */}
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-[28px] font-medium leading-[1.18] tracking-[-0.025em] text-[#F3F3F5] sm:text-[34px] lg:text-[38px]">
              {t("integrationsTitle")}
            </h2>
            <p className="mt-3.5 text-[14.5px] leading-[1.55] text-[#9A9AA6]">
              {t("integrationsSubtitle")}
            </p>
          </div>

          {/* 6 Unboxed Integration Categories — 3 Columns x 2 Rows */}
          <div
            data-testid="integration-category-grid"
            className="mt-14 grid grid-cols-1 gap-x-12 gap-y-10 text-left sm:grid-cols-2 lg:grid-cols-3"
          >
            {INTEGRATION_CATEGORIES.map((category) => {
              const catKey =
                category.id === "project-management"
                  ? "projectManagement"
                  : (category.id as "meetings" | "email" | "collaboration" | "crm" | "ats");
              return (
                <div key={category.id} data-testid="integration-category-item">
                  <div className="flex items-center gap-2.5">
                    {category.logos.map((logo) => {
                      const LogoIcon = logo.Icon;
                      return (
                        <span
                          key={logo.name}
                          title={logo.name}
                          aria-label={logo.name}
                          className="inline-flex h-5 w-5 items-center justify-center"
                        >
                          <LogoIcon className="h-5 w-5" />
                        </span>
                      );
                    })}
                  </div>
                  <h3 className="mt-3 text-[14px] font-semibold tracking-[-0.01em] text-[#F3F3F5]">
                    {t(`integrationsCategories.${catKey}.title`)}
                  </h3>
                  <p className="mt-2 max-w-[310px] text-[13.5px] leading-[1.55] text-[#9A9AA6]">
                    {t(`integrationsCategories.${catKey}.desc`)}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Wide Blue -> Indigo -> Purple Animated Integration Ecosystem Panel */}
          <div
            data-testid="integration-ecosystem-panel"
            data-marquee-paused={pageHidden ? "true" : "false"}
            className="relative mt-14 flex min-h-[410px] items-center justify-center overflow-hidden rounded-[24px] px-4 py-12 sm:min-h-[465px] sm:py-16"
            style={{
              background:
                "linear-gradient(180deg, #1743A8 0%, #243898 34%, #2F2068 70%, #220E36 100%)",
            }}
          >
            {/* Layer 2: Three Independently Moving Horizontal Icon Tracks */}
            <div
              aria-hidden="true"
              data-testid="integration-marquee-rows"
              className="pointer-events-none absolute inset-0 z-[1] flex flex-col justify-center gap-3.5 select-none sm:gap-4"
            >
              <MarqueeRow items={MARQUEE_ROW_1} direction="ltr" durationSec={28} rowIndex={1} />
              <MarqueeRow items={MARQUEE_ROW_2} direction="rtl" durationSec={34} rowIndex={2} />
              <MarqueeRow items={MARQUEE_ROW_3} direction="ltr" durationSec={30} rowIndex={3} />
            </div>

            {/* Layer 3: Subtle Ambient Depth & Edge Vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background:
                  "radial-gradient(56% 52% at 50% 50%, rgba(124, 92, 255, 0.22) 0%, rgba(16, 12, 40, 0.08) 65%, rgba(12, 8, 28, 0.28) 100%)",
              }}
            />

            {/* Layer 4: Stationary Translucent Marketing Sync Frosted-Glass Card */}
            <div
              data-testid="ecosystem-glass-card"
              className="relative z-10 w-full max-w-[410px] rounded-[18px] border border-white/[0.22] bg-gradient-to-b from-[#667ECA]/30 via-[#4B4E8E]/34 to-[#362254]/40 px-6 py-7 text-white shadow-[0_24px_70px_rgba(6,4,20,0.42),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl sm:px-8 sm:py-8"
            >
              <div className="text-[17px] font-semibold tracking-[-0.015em] text-white">
                Marketing Sync
              </div>
              <div className="mt-1 text-[12px] text-white/65">Dec 12, 11:00</div>

              <div className="mt-6 text-[12.5px] font-medium text-white/90">Priorities</div>
              <ul className="mt-3 space-y-3 text-[12.5px] leading-[1.55] text-white/85">
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/80" />
                  <span>
                    <strong className="font-medium text-white">Q4 Campaigns:</strong> Finalize the
                    key campaigns and creative direction.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/80" />
                  <span>
                    <strong className="font-medium text-white">Ad Creatives:</strong> Team will
                    work on new variations based on the data.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/80" />
                  <span>
                    <strong className="font-medium text-white">Launch Timeline:</strong> All teams
                    to share their timelines and dependencies.
                  </span>
                </li>
              </ul>

              {/* Two Subtle Skeleton / Progress Bars */}
              <div className="mt-4 space-y-3 opacity-50">
                <div className="flex items-center gap-2.5">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-white/70" />
                  <div className="h-2 w-[82%] rounded-full bg-white/25" />
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-white/70" />
                  <div className="h-2 w-[48%] rounded-full bg-white/20" />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-white/40">
            Illustrative compatible-tools showcase — manage local demo connectors in{" "}
            <Link href="/product/integrations" className="underline hover:text-white/70">
              Fireflies Integrations
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 8. SUPERCHARGE YOUR MEETINGS WITH FIREFLIES APPS (Preserved) */}
      <section
        id="apps"
        className="border-y border-white/5 bg-[#090414] px-4 py-20 text-center sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-400">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-tight">
            {t("appsTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#B6B9C8]">
            {t("appsSubtitle")}
          </p>
          <div className="mt-8">
            <Link
              href="/auth/signup"
              className="inline-flex items-center rounded-lg bg-[#7C5CFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6B46FF]"
            >
              {t("tryAskFred")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
