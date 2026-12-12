import Link from "next/link";
import { Zap } from "lucide-react";

const ROW_1 = ["Asana", "ClickUp", "Salesforce", "Google Meet", "Monday", "MS Teams", "HubSpot", "Zoom"];
const ROW_2 = ["Todoist", "Zapier", "Notion", "Linear", "Jira", "Slack", "Dropbox", "Confluence"];
const ROW_3 = ["Calendar", "Skype", "Word", "Gmail", "OpenAI", "Docs", "WhatsApp", "Airtable"];

export function IntegrationsShowcase() {
  return (
    <>
      {/* Integrations Wall Showcase (download (9).png) */}
      <section id="integrations" className="bg-black px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1742A4] via-[#26286E] to-[#1D0F2E] px-4 py-14 sm:px-8 sm:py-20">
            {/* Background App Tile Rows */}
            <div className="pointer-events-none select-none space-y-4 opacity-80" aria-hidden="true">
              {[ROW_1, ROW_2, ROW_3].map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="grid grid-cols-4 gap-3 sm:grid-cols-8"
                >
                  {row.map((app) => (
                    <div
                      key={app}
                      className="flex h-14 items-center justify-center rounded-xl border border-white/15 bg-white/10 px-2 text-center text-[11px] font-semibold tracking-tight text-white/90 backdrop-blur-sm"
                    >
                      {app}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Centered Frosted Marketing Sync Overlay Card (download (9).png) */}
            <div className="relative z-10 mx-auto -mt-36 max-w-md rounded-2xl border border-white/20 bg-[#2C3A6D]/75 p-6 text-white shadow-2xl backdrop-blur-xl sm:-mt-48 sm:p-7">
              <div className="text-lg font-semibold tracking-tight">Marketing Sync</div>
              <div className="mt-0.5 text-xs text-white/70">Dec 12, 11:00</div>

              <div className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/80">
                Priorities
              </div>
              <ul className="mt-3 space-y-3 text-sm leading-relaxed text-white/90">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                  <span>Q4 Campaigns: Finalize the key campaigns and creative direction.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                  <span>Ad Creatives: Team will work on new variations based on the data.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                  <span>Launch Timeline: All teams to share their timelines and dependencies.</span>
                </li>
              </ul>

              <div className="mt-5 space-y-2.5 opacity-45">
                <div className="h-2.5 w-4/5 rounded-full bg-white/30" />
                <div className="h-2.5 w-3/5 rounded-full bg-white/25" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fireflies Apps / AskFred Showcase (Reference IVoHg...) */}
      <section
        id="apps"
        className="border-y border-white/5 bg-[#090414] px-4 py-20 text-center sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-400">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-tight">
            Supercharge your meetings with Fireflies apps.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#B6B9C8]">
            Use AI to automate actions from meetings. Answer questions, customize notes, and
            generate content with a click.
          </p>
          <div className="mt-8">
            <Link
              href="/auth/signup"
              className="inline-flex items-center rounded-lg bg-[#7C5CFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6B46FF]"
            >
              Try AskFred
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
