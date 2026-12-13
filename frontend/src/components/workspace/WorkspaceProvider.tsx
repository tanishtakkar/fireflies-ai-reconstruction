"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  awardOnboardingReward,
  type OnboardingRewardId,
  type OnboardingRewardStatus,
} from "@/lib/onboarding-rewards";
import {
  useWorkspaceState,
  type DemoAuthProvider,
  type WorkspaceOnboardingState,
} from "@/lib/workspace-store";

export type OnboardingModalKind = "tour" | "desktop" | "mobile" | null;

interface WorkspaceContextValue {
  state: WorkspaceOnboardingState;
  hydrated: boolean;
  updateState: (updater: (prev: WorkspaceOnboardingState) => WorkspaceOnboardingState) => void;
  signInDemo: (provider: DemoAuthProvider, email?: string) => WorkspaceOnboardingState;
  signOutDemo: () => Promise<void>;
  resetAll: () => void;
  toggleIntegration: (slug: string) => void;
  completeOnboardingReward: (
    id: OnboardingRewardId,
    options?: { status?: OnboardingRewardStatus; detail?: string },
  ) => void;
  activeOnboardingModal: OnboardingModalKind;
  setActiveOnboardingModal: (kind: OnboardingModalKind) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  upgradeModalOpen: boolean;
  setUpgradeModalOpen: (open: boolean) => void;
  helpModalOpen: boolean;
  setHelpModalOpen: (open: boolean) => void;
  inviteModalOpen: boolean;
  setInviteModalOpen: (open: boolean) => void;
  addConnectorsModalOpen: boolean;
  setAddConnectorsModalOpen: (open: boolean) => void;
  chatSearchOpen: boolean;
  setChatSearchOpen: (open: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const store = useWorkspaceState();
  const [activeOnboardingModal, setActiveOnboardingModal] = useState<OnboardingModalKind>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [addConnectorsModalOpen, setAddConnectorsModalOpen] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [bfcacheVerifying, setBfcacheVerifying] = useState(false);

  // Browser back-forward cache (BFCache) restoration guard:
  // Revalidate authoritative server session before allowing restored workspace UI to appear.
  useEffect(() => {
    let active = true;
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setBfcacheVerifying(true);
      void (async () => {
        try {
          const res = await fetch("/api/v1/auth/session", {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          if (!res.ok) {
            window.location.replace("/");
            return;
          }
          if (active) {
            setBfcacheVerifying(false);
          }
        } catch {
          window.location.replace("/");
        }
      })();
    };

    window.addEventListener("pageshow", onPageShow);
    return () => {
      active = false;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  // Global Cmd/Ctrl+K shortcut to open workspace search shell
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const completeOnboardingReward = (
    id: OnboardingRewardId,
    options?: { status?: OnboardingRewardStatus; detail?: string },
  ) => {
    store.updateState((prev) => ({
      ...prev,
      onboardingRewards: awardOnboardingReward(prev.onboardingRewards, id, options),
    }));
  };

  const toggleIntegration = (slug: string) => {
    store.updateState((prev) => {
      const exists = prev.connectedIntegrations.includes(slug);
      const nextConnected = exists
        ? prev.connectedIntegrations.filter((s) => s !== slug)
        : [...prev.connectedIntegrations, slug];
      const shouldAward = !exists && (slug === "slack" || slug === "gmail");
      return {
        ...prev,
        connectedIntegrations: nextConnected,
        onboardingRewards: shouldAward
          ? awardOnboardingReward(prev.onboardingRewards, "connect_slack_email", {
              status: "completed",
              detail: `Demo ${slug} connection enabled`,
            })
          : prev.onboardingRewards,
      };
    });
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ...store,
        toggleIntegration,
        completeOnboardingReward,
        activeOnboardingModal,
        setActiveOnboardingModal,
        activeChatId,
        setActiveChatId,
        mobileNavOpen,
        setMobileNavOpen,
        searchOpen,
        setSearchOpen,
        upgradeModalOpen,
        setUpgradeModalOpen,
        helpModalOpen,
        setHelpModalOpen,
        inviteModalOpen,
        setInviteModalOpen,
        addConnectorsModalOpen,
        setAddConnectorsModalOpen,
        chatSearchOpen,
        setChatSearchOpen,
      }}
    >
      {bfcacheVerifying && (
        <div
          data-testid="bfcache-session-guard"
          aria-busy="true"
          className="fixed inset-0 z-[100] bg-[#080808]"
        />
      )}
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return ctx;
}
