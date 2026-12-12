"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  useWorkspaceState,
  type DemoAuthProvider,
  type WorkspaceOnboardingState,
} from "@/lib/workspace-store";

interface WorkspaceContextValue {
  state: WorkspaceOnboardingState;
  hydrated: boolean;
  updateState: (updater: (prev: WorkspaceOnboardingState) => WorkspaceOnboardingState) => void;
  signInDemo: (provider: DemoAuthProvider, email?: string) => WorkspaceOnboardingState;
  signOutDemo: () => void;
  resetAll: () => void;
  toggleIntegration: (slug: string) => void;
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
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const store = useWorkspaceState();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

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

  const toggleIntegration = (slug: string) => {
    store.updateState((prev) => {
      const exists = prev.connectedIntegrations.includes(slug);
      return {
        ...prev,
        connectedIntegrations: exists
          ? prev.connectedIntegrations.filter((s) => s !== slug)
          : [...prev.connectedIntegrations, slug],
      };
    });
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ...store,
        toggleIntegration,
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
      }}
    >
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
