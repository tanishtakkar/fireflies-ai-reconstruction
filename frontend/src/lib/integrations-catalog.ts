export interface IntegrationItem {
  slug: string;
  name: string;
  category: "Communication" | "Calendar" | "Video Conferencing" | "Productivity & CRM";
  tagline: string;
  description: string;
  capabilities: string[];
  previewTitle: string;
  previewLines: string[];
  accentClass: string;
}

export const INTEGRATIONS_CATALOG: IntegrationItem[] = [
  {
    slug: "gmail",
    name: "Gmail",
    category: "Communication",
    tagline: "Sort & draft replies",
    description:
      "Pull meeting context from inbox threads and auto-draft structured follow-up emails directly from action items.",
    capabilities: [
      "Draft follow-up emails from meeting recaps",
      "Surface inbox blockers in your Daily Brief",
      "Match participant context automatically",
    ],
    previewTitle: "Follow-up Draft · Q4 Campaign Sync",
    previewLines: [
      "To: sarah@acme.demo, marcus@acme.demo",
      "Subject: Recap & 3 Action Items from today's call",
      "Status: Ready for review in Demo Inbox",
    ],
    accentClass: "from-rose-500/20 to-amber-500/15 border-rose-500/30",
  },
  {
    slug: "slack",
    name: "Slack",
    category: "Communication",
    tagline: "Summarize threads & post recaps",
    description:
      "Post structured meeting briefs, action items, and soundbites straight into team channels like #deals or #product.",
    capabilities: [
      "Auto-post AI meeting briefs to chosen channels",
      "Summarize long Slack threads on demand",
      "Sync blockers into Daily Brief",
    ],
    previewTitle: "Slack Assistant · #product-sync",
    previewLines: [
      "@Fred posted summary for Sprint Planning (42 mins)",
      "3 action items assigned · 2 decisions logged",
      "Demo rule: Post recap when meeting completes",
    ],
    accentClass: "from-violet-500/25 to-fuchsia-500/15 border-violet-500/35",
  },
  {
    slug: "zoom",
    name: "Zoom",
    category: "Video Conferencing",
    tagline: "Capture every call",
    description:
      "Configure Fred to join scheduled Zoom meetings automatically and generate speaker-labeled transcripts.",
    capabilities: [
      "Auto-join Zoom meetings on your calendar",
      "Capture speaker labels and millisecond timestamps",
      "Trigger recap delivery when call ends",
    ],
    previewTitle: "Zoom Auto-Capture Rule (Demo)",
    previewLines: [
      "Join policy: All meetings with Zoom link",
      "Bot display name: Fred.ai Notetaker",
      "Status: Ready for simulated capture",
    ],
    accentClass: "from-sky-500/20 to-blue-500/15 border-sky-500/30",
  },
  {
    slug: "google-calendar",
    name: "Google Calendar",
    category: "Calendar",
    tagline: "Sync upcoming meetings",
    description:
      "Keep Fred aware of upcoming meetings, invitees, and web-conference links for automatic Meeting Prep.",
    capabilities: [
      "Sync upcoming events & attendee lists",
      "Power Meeting Prep briefs before calls",
      "Enable Fireflies Scheduler booking slots",
    ],
    previewTitle: "Calendar Sync Preview (Demo)",
    previewLines: [
      "Next: Product Roadmap Review · 2:00 PM",
      "Attendees: 4 teammates · Link detected",
      "Fred auto-join: Enabled",
    ],
    accentClass: "from-blue-500/20 to-emerald-500/15 border-blue-500/30",
  },
  {
    slug: "google-meet",
    name: "Google Meet",
    category: "Video Conferencing",
    tagline: "Instant Meet transcripts",
    description:
      "Capture Google Meet calls with clear speaker attribution and automatic summary generation.",
    capabilities: [
      "Detect Meet links from calendar invites",
      "Generate chaptered transcripts & tasks",
      "Share recaps with invitees automatically",
    ],
    previewTitle: "Google Meet Capture (Demo)",
    previewLines: [
      "Meeting: Design Crit · 35 mins",
      "Speakers identified: 3",
      "Summary & action items generated",
    ],
    accentClass: "from-emerald-500/20 to-teal-500/15 border-emerald-500/30",
  },
  {
    slug: "microsoft-teams",
    name: "Microsoft Teams",
    category: "Video Conferencing",
    tagline: "Enterprise Teams capture",
    description:
      "Connect Teams meetings so every standup, client review, and leadership sync is searchable in your workspace.",
    capabilities: [
      "Auto-join Teams web conference links",
      "Post recaps to Teams channels",
      "Respect internal-only sharing preferences",
    ],
    previewTitle: "Teams Channel Sync (Demo)",
    previewLines: [
      "Channel: Engineering Standup",
      "Transcript & 5 tasks synced",
      "Demo Connection active",
    ],
    accentClass: "from-indigo-500/20 to-violet-500/15 border-indigo-500/30",
  },
  {
    slug: "hubspot",
    name: "HubSpot",
    category: "Productivity & CRM",
    tagline: "Log call notes to CRM",
    description:
      "Automatically attach call summaries, next steps, and deal risks to matching HubSpot contacts and deals.",
    capabilities: [
      "Match attendees to HubSpot contacts",
      "Log call summaries on deal timelines",
      "Push follow-up tasks to deal owners",
    ],
    previewTitle: "HubSpot Deal Timeline (Demo)",
    previewLines: [
      "Deal: Acme Corp — Annual Workspace",
      "Logged: Kickoff Call summary + 4 tasks",
      "Stage note updated automatically",
    ],
    accentClass: "from-orange-500/20 to-amber-500/15 border-orange-500/30",
  },
  {
    slug: "notion",
    name: "Notion",
    category: "Productivity & CRM",
    tagline: "Export structured docs",
    description:
      "Send clean meeting summaries, decisions, and action items straight into your Notion team wiki.",
    capabilities: [
      "Create structured meeting pages in Notion",
      "Include clickable timestamp references",
      "Tag pages by meeting topic",
    ],
    previewTitle: "Notion Meeting Notes DB (Demo)",
    previewLines: [
      "Page: Weekly Architecture Sync",
      "Properties: Engineering · Completed",
      "Synced 1 overview + 4 action items",
    ],
    accentClass: "from-zinc-500/20 to-slate-500/15 border-zinc-500/30",
  },
  {
    slug: "linear",
    name: "Linear",
    category: "Productivity & CRM",
    tagline: "Turn action items into issues",
    description:
      "Convert meeting action items directly into trackable Linear issues with transcript context attached.",
    capabilities: [
      "Create Linear issues from action items",
      "Link issue back to meeting timestamp",
      "Keep sprint backlogs aligned with standups",
    ],
    previewTitle: "Linear Issue Created (Demo)",
    previewLines: [
      "ENG-214: Fix webhook retry idempotency",
      "Priority: High · Linked to 14:22 in transcript",
      "Demo sync enabled",
    ],
    accentClass: "from-violet-500/20 to-indigo-500/15 border-violet-500/30",
  },
];

export function getIntegrationBySlug(slug: string): IntegrationItem | undefined {
  return INTEGRATIONS_CATALOG.find((item) => item.slug === slug);
}

export interface OnboardingChecklistTask {
  id: string;
  label: string;
  description: string;
  href: string;
}

export const GET_STARTED_CHECKLIST: OnboardingChecklistTask[] = [
  {
    id: "review_settings",
    label: "Review meeting join preferences",
    description: "Confirm auto-join and recap sharing rules",
    href: "/settings",
  },
  {
    id: "connect_gmail",
    label: "Connect Gmail (Demo)",
    description: "Enable inbox context & email drafting preview",
    href: "/integrations/gmail",
  },
  {
    id: "connect_zoom",
    label: "Connect Zoom (Demo)",
    description: "Enable automated web-conference capture preview",
    href: "/integrations/zoom",
  },
  {
    id: "connect_slack",
    label: "Connect Slack Assistant (Demo)",
    description: "Route meeting briefs to team channels",
    href: "/integrations/slack",
  },
  {
    id: "try_askfred",
    label: "Ask Fred a question",
    description: "Run your first prompt in the dashboard composer",
    href: "/dashboard",
  },
  {
    id: "explore_import",
    label: "Explore Upload / Import shell",
    description: "Preview TXT, VTT, and JSON transcript ingestion",
    href: "/meetings/import",
  },
  {
    id: "visit_tasks",
    label: "Review Task Manager",
    description: "Check cross-meeting action item tracking",
    href: "/tasks",
  },
];
