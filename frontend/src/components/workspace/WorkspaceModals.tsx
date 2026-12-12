"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Copy, Gift, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useInviteTeamMember } from "@/hooks/useDashboardApi";
import { useWorkspaceSearch } from "@/hooks/useMeetingsApi";
import { formatMs } from "@/lib/formatters";
import { INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { useWorkspace } from "./WorkspaceProvider";

export function WorkspaceModals() {
  const {
    searchOpen,
    setSearchOpen,
    upgradeModalOpen,
    setUpgradeModalOpen,
    helpModalOpen,
    setHelpModalOpen,
    inviteModalOpen,
    setInviteModalOpen,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "admin" | "viewer">("member");
  const [inviteSent, setInviteSent] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const inviteMutation = useInviteTeamMember();

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 220);
    return () => window.clearTimeout(t);
  }, [query]);

  const searchQuery = useWorkspaceSearch(debouncedQuery, "all", searchOpen);

  const quickIntegrations = INTEGRATIONS_CATALOG.slice(0, 4);

  return (
    <>
      {/* Global FTS5 Search Dialog (GET /api/v1/search?q=) */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search Workspace"
        description="Powered by SQLite FTS5 full-text search across meetings, transcripts, summaries, and action items."
        className="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#2B2B2B] bg-[#1A1A1A] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#A0A0A0]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search meetings, quotes, speakers, or action items..."
              autoFocus
              className="w-full bg-transparent text-sm text-white placeholder-[#707070] focus:outline-none"
            />
          </div>

          {!debouncedQuery ? (
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#707070]">
                Quick Jump
              </div>
              <Link
                href="/meetings"
                onClick={() => setSearchOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E5E7EB] hover:bg-white/5"
              >
                <span className="font-medium text-white">Meetings Library</span>
                <span className="text-[#A0A0A0]">Browse all persisted meetings</span>
              </Link>
              {quickIntegrations.map((item) => (
                <Link
                  key={item.slug}
                  href={`/integrations/${item.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E5E7EB] hover:bg-white/5"
                >
                  <span className="font-medium text-white">{item.name}</span>
                  <span className="text-[#A0A0A0]">{item.tagline} · Demo</span>
                </Link>
              ))}
            </div>
          ) : searchQuery.isLoading ? (
            <div className="py-6 text-center text-xs text-[#A0A0A0]">Searching SQLite FTS5...</div>
          ) : searchQuery.isError ? (
            <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
              Search error: {searchQuery.error.message}
            </div>
          ) : (searchQuery.data?.hits ?? []).length === 0 ? (
            <div className="py-6 text-center text-xs text-[#A0A0A0]">
              No matches found for &ldquo;{debouncedQuery}&rdquo;.
            </div>
          ) : (
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#707070]">
                <span>
                  {searchQuery.data?.total ?? 0} result
                  {(searchQuery.data?.total ?? 0) === 1 ? "" : "s"}
                </span>
                <span className="uppercase">Engine: {searchQuery.data?.engine}</span>
              </div>

              {(searchQuery.data?.hits ?? []).map((hit) => {
                const href =
                  hit.timestamp_ms !== null && hit.timestamp_ms !== undefined
                    ? `/meetings/${hit.meeting_id}?t=${hit.timestamp_ms}`
                    : `/meetings/${hit.meeting_id}`;
                return (
                  <Link
                    key={`${hit.category}-${hit.entity_id}`}
                    href={href}
                    onClick={() => setSearchOpen(false)}
                    className="block rounded-xl border border-[#252525] bg-[#161616] p-3 text-xs transition-colors hover:border-violet-500/50 hover:bg-[#1B1D27]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-white">{hit.meeting_title}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {hit.timestamp_ms !== null && hit.timestamp_ms !== undefined && (
                          <span className="inline-flex items-center gap-1 rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] text-violet-300">
                            <Clock className="h-2.5 w-2.5" />
                            {formatMs(hit.timestamp_ms)}
                          </span>
                        )}
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] capitalize text-[#D4D4D4]">
                          {hit.category}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#A0A0A0]">
                      {hit.speaker_label ? `${hit.speaker_label}: ` : ""}
                      {hit.snippet}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* Informational-Only Upgrade Comparison Modal (Zero Payment Fields) */}
      <Modal
        open={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        title="Your Free Workspace Plan"
        description="Informational plan overview only. Payment collection is disabled and all assignment workflows are unlocked on the Free Plan."
      >
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Free Forever Plan — Active ($0)</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#D4D4D4]">
              Includes Meetings Library, interactive 3-column Meeting Detail, synchronized
              playback, inline transcript editing, summaries, action items, FTS5 search, and
              TXT/VTT/JSON imports with zero usage lockouts.
            </p>
          </div>
          <div className="rounded-xl border border-[#262626] bg-[#161616] p-4">
            <div className="font-semibold text-white">Pro / Business (Reference Tier)</div>
            <p className="mt-1 text-[#A0A0A0]">
              Multi-tenant enterprise SSO, custom storage retention, and live third-party OAuth
              webhooks are documented as future architecture extensions.
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(false)}
              className="rounded-lg bg-[#7045EA] px-4 py-2 font-semibold text-white hover:bg-[#6237DC]"
            >
              Continue on Free Plan
            </button>
          </div>
        </div>
      </Modal>

      {/* Help & Keyboard Shortcuts Modal */}
      <Modal
        open={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        title="Workspace Help & Shortcuts"
        description="Shared demonstration workspace using synthetic data."
      >
        <div className="space-y-3 text-xs text-[#D4D4D4]">
          <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
            <span>Open global FTS5 search</span>
            <kbd className="rounded border border-[#343746] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-white">
              Ctrl / Cmd + K
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
            <span>Close active dialog</span>
            <kbd className="rounded border border-[#343746] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-white">
              Esc
            </kbd>
          </div>
          <p className="pt-1 text-[11px] leading-relaxed text-[#A0A0A0]">
            Demo OAuth sign-in and Connectors are local simulations. Do not upload real
            confidential or sensitive recordings.
          </p>
        </div>
      </Modal>

      {/* Persisted Demo Invite Teammates Modal (screenshot-133455) */}
      <Modal
        open={inviteModalOpen}
        onClose={() => {
          setInviteModalOpen(false);
          setInviteSent(false);
          setInviteEmail("");
          setInviteError(null);
        }}
        title="Invite your teammates"
        description="Persists demo workspace teammates to SQLite (no external email is sent)."
      >
        {inviteSent ? (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-300">
              Teammate <span className="font-semibold">{inviteEmail}</span> added to your workspace team directory.
            </div>
            <div className="flex justify-end gap-2">
              <Link
                href="/settings?scope=team&section=teammates"
                onClick={() => {
                  setInviteModalOpen(false);
                  setInviteSent(false);
                  setInviteEmail("");
                }}
                className="rounded-lg border border-[#2E2E2E] px-3.5 py-2 text-[#D4D4D4] hover:bg-white/5"
              >
                View Team Directory
              </Link>
              <button
                type="button"
                onClick={() => {
                  setInviteModalOpen(false);
                  setInviteSent(false);
                  setInviteEmail("");
                }}
                className="rounded-lg bg-[#7045EA] px-4 py-2 font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setInviteError(null);
              const firstEmail = inviteEmail.split(/[,\t\s]+/).map((s) => s.trim()).filter(Boolean)[0];
              if (!firstEmail) return;
              try {
                await inviteMutation.mutateAsync({ email: firstEmail, role: inviteRole });
                setInviteEmail(firstEmail);
                setInviteSent(true);
              } catch (err) {
                setInviteError(err instanceof Error ? err.message : "Failed to invite teammate.");
              }
            }}
            className="space-y-3.5"
          >
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
              <span className="flex items-center gap-2">
                <Gift className="h-3.5 w-3.5 shrink-0" />
                Collaborate on transcripts and action items across your demo workspace
              </span>
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText(`${window.location.origin}/auth/login?invite=demo`);
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 1800);
                  }
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-violet-300 hover:bg-white/5"
              >
                <Copy className="h-3 w-3" />
                {copiedLink ? "Copied" : "Invite Link"}
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@company.demo"
                className="flex-1 rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
              />
              <select
                aria-label="Teammate role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as "member" | "admin" | "viewer")}
                className="rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] px-2.5 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>

            {inviteError && (
              <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {inviteError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="rounded-lg border border-[#2E2E2E] px-4 py-2 text-xs text-[#D4D4D4] hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={inviteMutation.isPending}
                className="rounded-lg bg-[#7045EA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6237DC] disabled:opacity-50"
              >
                {inviteMutation.isPending ? "Sending..." : "Send Invite"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
