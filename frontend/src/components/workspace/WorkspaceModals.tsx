"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Clock, Copy, Gift, Search, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useInviteTeamMember, useTeamMembers } from "@/hooks/useDashboardApi";
import { useWorkspaceSearch } from "@/hooks/useMeetingsApi";
import { formatMs } from "@/lib/formatters";
import { INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { AddConnectorsModal } from "./AddConnectorsModal";
import { ChatHistorySearchModal } from "./ChatHistorySearchModal";
import { IntegrationIcon } from "./IntegrationIcon";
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
    completeOnboardingReward,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const inviteMutation = useInviteTeamMember();
  const teamMembersQuery = useTeamMembers();

  const closeInviteModal = useCallback(() => {
    setInviteModalOpen(false);
    setInvitedEmails([]);
    setInviteEmail("");
    setInviteError(null);
  }, [setInviteModalOpen]);

  useEffect(() => {
    if (!inviteModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInviteModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inviteModalOpen, closeInviteModal]);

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

      {/* Persisted Demo Invite Teammates Modal (Screen 4 reference layout) */}
      {inviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-modal-title"
          onClick={closeInviteModal}
        >
          <div
            className="w-full max-w-[600px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Upper main invite card */}
            <div className="rounded-[14px] border border-[#242424] bg-[#141414] p-5 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <h2
                  id="invite-modal-title"
                  className="text-[15px] font-semibold text-[#F2F2F2]"
                >
                  Invite your teammates
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof navigator !== "undefined" && navigator.clipboard) {
                        void navigator.clipboard.writeText(
                          `${window.location.origin}/auth/login?invite=demo`,
                        );
                        setCopiedLink(true);
                        window.setTimeout(() => setCopiedLink(false), 1800);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[12px] font-medium text-[#9B7EF5] transition-colors hover:bg-white/[0.05] hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedLink ? "Copied!" : "Invite Link"}
                  </button>
                  <button
                    type="button"
                    onClick={closeInviteModal}
                    aria-label="Close invite modal"
                    className="rounded-[8px] p-1 text-[#808080] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Compact emerald collaboration strip (honest copy, no fake rewards) */}
              <div className="mt-3.5 flex items-center gap-2 rounded-[10px] border border-emerald-500/20 bg-emerald-500/[0.08] px-3.5 py-2 text-[12px] text-emerald-300">
                <Gift className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>Invite teammates to collaborate in your workspace.</span>
              </div>

              {invitedEmails.length > 0 ? (
                <div className="mt-4 space-y-3.5 text-[12.5px]">
                  <div className="rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-200">
                    <div className="font-medium text-emerald-300">
                      {invitedEmails.length === 1
                        ? `Teammate ${invitedEmails[0]} invited`
                        : `${invitedEmails.length} teammates invited: ${invitedEmails.join(", ")}`}
                    </div>
                    <p className="mt-1 text-[11.5px] text-emerald-200/80">
                      Local demo invitation recorded in SQLite (no external email sent).
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href="/settings?scope=team&section=teammates"
                      onClick={closeInviteModal}
                      className="rounded-[9px] border border-[#2A2A2A] px-3.5 py-2 text-[12px] font-medium text-[#D4D4D4] transition-colors hover:bg-white/[0.05]"
                    >
                      View Team Directory
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setInvitedEmails([]);
                        setInviteEmail("");
                        setInviteError(null);
                      }}
                      className="rounded-[9px] border border-[#2A2A2A] px-3.5 py-2 text-[12px] font-medium text-[#D4D4D4] transition-colors hover:bg-white/[0.05]"
                    >
                      Invite more
                    </button>
                    <button
                      type="button"
                      onClick={closeInviteModal}
                      className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#5F35D8]"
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
                    const rawList = inviteEmail
                      .split(/[,\t;\s]+/)
                      .map((s) => s.trim().toLowerCase())
                      .filter(Boolean);
                    if (rawList.length === 0) {
                      setInviteError("Enter at least one email address.");
                      return;
                    }
                    const uniqueEmails = Array.from(new Set(rawList));
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    const invalid = uniqueEmails.filter((em) => !emailRegex.test(em));
                    if (invalid.length > 0) {
                      setInviteError(
                        `Invalid email address${invalid.length > 1 ? "es" : ""}: ${invalid.join(", ")}`,
                      );
                      return;
                    }
                    const existingSet = new Set(
                      (teamMembersQuery.data?.items ?? []).map((m) => m.email.toLowerCase()),
                    );
                    const duplicates = uniqueEmails.filter((em) => existingSet.has(em));
                    if (duplicates.length > 0) {
                      setInviteError(
                        `Already invited in this workspace: ${duplicates.join(", ")}`,
                      );
                      return;
                    }

                    const succeeded: string[] = [];
                    try {
                      for (const em of uniqueEmails) {
                        await inviteMutation.mutateAsync({ email: em, role: "member" });
                        succeeded.push(em);
                      }
                      completeOnboardingReward("invite_teammate", {
                        status: "completed",
                        detail: "Local demo teammate invitation recorded (no external email sent)",
                      });
                      setInvitedEmails(succeeded);
                    } catch (err) {
                      if (succeeded.length > 0) {
                        setInvitedEmails(succeeded);
                      }
                      setInviteError(
                        err instanceof Error ? err.message : "Failed to invite teammate.",
                      );
                    }
                  }}
                  className="mt-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={inviteEmail}
                      onChange={(e) => {
                        setInviteEmail(e.target.value);
                        if (inviteError) setInviteError(null);
                      }}
                      placeholder="Emails separated by comma or tab"
                      aria-label="Emails separated by comma or tab"
                      autoFocus
                      className="flex-1 rounded-[10px] border border-[#2A2A2A] bg-[#0F0F0F] px-3.5 py-2.5 text-[13px] text-[#F2F2F2] placeholder-[#6B6B6B] focus:border-[#7045EA] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={inviteMutation.isPending}
                      className="shrink-0 rounded-[10px] bg-[#7045EA] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#5F35D8] disabled:opacity-50"
                    >
                      {inviteMutation.isPending ? "Sending..." : "Send Invite"}
                    </button>
                  </div>

                  {inviteError ? (
                    <div
                      role="alert"
                      className="rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200"
                    >
                      {inviteError}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#707070]">
                      Local demo invitation recorded in SQLite (no external email sent).
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Lower separate bar: Invite teammates from other workspaces */}
            <Link
              href="/integrations"
              onClick={closeInviteModal}
              className="mt-2.5 flex items-center justify-between rounded-[14px] border border-[#242424] bg-[#141414] px-5 py-3.5 transition-colors hover:border-[#303030] hover:bg-[#191919]"
            >
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium text-[#E5E5E5]">
                  Invite teammates from other workspaces
                </span>
                <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#8E8E8E]">
                  Demo
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#262626] bg-[#1B1B1B]">
                  <IntegrationIcon slug="ms-teams" className="h-3.5 w-3.5" />
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#262626] bg-[#1B1B1B]">
                  <IntegrationIcon slug="slack" className="h-3.5 w-3.5" />
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#262626] bg-[#1B1B1B]">
                  <IntegrationIcon slug="hubspot" className="h-3.5 w-3.5" />
                </span>
                <ChevronRight className="ml-0.5 h-4 w-4 text-[#808080]" />
              </div>
            </Link>
          </div>
        </div>
      )}
      <ChatHistorySearchModal />
      <AddConnectorsModal />
    </>
  );
}
