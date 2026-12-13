"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authApi } from "./api-client";
import {
  normalizeOnboardingRewards,
  type OnboardingRewardsMap,
} from "@/lib/onboarding-rewards";

export type FeatureId =
  | "notetaker"
  | "talk"
  | "scheduler"
  | "email_assistant"
  | "slack_assistant"
  | "voice_agents"
  | "clips"
  | "fred_bots"
  | "fireflies_fly";

export type DemoAuthProvider = "google" | "microsoft" | "apple" | "sso";

export interface DemoSession {
  authenticated: boolean;
  provider: DemoAuthProvider;
  userName: string;
  userEmail: string;
  signedInAt: string;
}

export interface MeetingPreferences {
  unlimitedFreeTranscripts: boolean;
  joinRule: "all_web_conf" | "owned_only" | "manual_invite";
  recapRecipients: "everyone_on_invite" | "only_me" | "internal_team";
}

export interface DemoChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface DemoChatThread {
  id: string;
  title: string;
  messages: DemoChatMessage[];
  updatedAt: string;
}

export interface WorkspaceOnboardingState {
  session: DemoSession | null;
  onboardingStep: 1 | 2 | 3 | 4 | 5;
  onboardingCompleted: boolean;
  planTier: "free";
  selectedFeatures: FeatureId[];
  activeFeaturePreview: FeatureId;
  meetingPrefs: MeetingPreferences;
  role: string | null;
  jobTitle: string | null;
  connectedIntegrations: string[];
  // Phase 3 Workspace UI persistence
  promoBannerDismissed: boolean;
  assistantBannerDismissed: boolean;
  sidebarCollapsed: boolean;
  checklistCompletedIds: string[];
  onboardingRewards: OnboardingRewardsMap;
  demoChats: DemoChatThread[];
  updatedAt: string;
}

const STORAGE_KEY = "fireflies_demo_workspace_v1";

export const DEFAULT_WORKSPACE_STATE: WorkspaceOnboardingState = {
  session: null,
  onboardingStep: 1,
  onboardingCompleted: false,
  planTier: "free",
  selectedFeatures: ["notetaker"],
  activeFeaturePreview: "notetaker",
  meetingPrefs: {
    unlimitedFreeTranscripts: true,
    joinRule: "all_web_conf",
    recapRecipients: "everyone_on_invite",
  },
  role: null,
  jobTitle: null,
  connectedIntegrations: [],
  promoBannerDismissed: false,
  assistantBannerDismissed: false,
  sidebarCollapsed: false,
  checklistCompletedIds: [],
  onboardingRewards: {},
  demoChats: [],
  updatedAt: new Date(0).toISOString(),
};

/**
 * Isolated persistence adapter (Phases 2–3).
 * Zero localStorage access is permitted outside this module.
 * In Phase 5, server-backed settings sync directly via /api/v1/settings.
 */
export const workspaceStore = {
  load(): WorkspaceOnboardingState {
    if (typeof window === "undefined") return DEFAULT_WORKSPACE_STATE;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_WORKSPACE_STATE;
      const parsed = JSON.parse(raw) as Partial<WorkspaceOnboardingState>;
      return {
        ...DEFAULT_WORKSPACE_STATE,
        ...parsed,
        planTier: "free", // Free-access guarantee is strictly immutable
        meetingPrefs: {
          ...DEFAULT_WORKSPACE_STATE.meetingPrefs,
          ...(parsed.meetingPrefs ?? {}),
        },
        connectedIntegrations: Array.isArray(parsed.connectedIntegrations)
          ? parsed.connectedIntegrations
          : [],
        checklistCompletedIds: Array.isArray(parsed.checklistCompletedIds)
          ? parsed.checklistCompletedIds
          : [],
        onboardingRewards: normalizeOnboardingRewards(parsed.onboardingRewards),
        demoChats: Array.isArray(parsed.demoChats) ? parsed.demoChats : [],
      };
    } catch {
      return DEFAULT_WORKSPACE_STATE;
    }
  },

  save(state: WorkspaceOnboardingState): WorkspaceOnboardingState {
    const next: WorkspaceOnboardingState = {
      ...state,
      planTier: "free",
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in restricted browsing modes
      }
    }
    return next;
  },

  reset(): WorkspaceOnboardingState {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    return DEFAULT_WORKSPACE_STATE;
  },
};

export function useWorkspaceState() {
  const [state, setState] = useState<WorkspaceOnboardingState>(DEFAULT_WORKSPACE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const logoutPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    setState(workspaceStore.load());
    setHydrated(true);
  }, []);

  const updateState = useCallback(
    (updater: (prev: WorkspaceOnboardingState) => WorkspaceOnboardingState) => {
      setState((prev) => {
        const next = workspaceStore.save(updater(prev));
        return next;
      });
    },
    [],
  );

  const signInDemo = useCallback(
    (provider: DemoAuthProvider, email?: string) => {
      const resolvedEmail =
        email?.trim() ||
        (provider === "google"
          ? "alex.morgan@demo.fireflies.local"
          : provider === "microsoft"
            ? "alex.morgan@contoso.demo.local"
            : "alex.morgan@icloud.demo.local");
      const namePart = resolvedEmail.split("@")[0] ?? "Demo User";
      const displayName = namePart
        .split(/[._-]/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      let nextState = DEFAULT_WORKSPACE_STATE;
      setState((prev) => {
        nextState = workspaceStore.save({
          ...prev,
          session: {
            authenticated: true,
            provider,
            userName: displayName || "Alex Morgan",
            userEmail: resolvedEmail,
            signedInAt: new Date().toISOString(),
          },
        });
        return nextState;
      });
      return nextState;
    },
    [],
  );

  const signOutDemo = useCallback(async (): Promise<void> => {
    if (logoutPromiseRef.current) {
      return logoutPromiseRef.current;
    }

    const promise = (async () => {
      await authApi.logout();
      setState((prev) =>
        workspaceStore.save({
          ...prev,
          session: null,
        }),
      );
    })();

    logoutPromiseRef.current = promise;
    try {
      await promise;
    } finally {
      logoutPromiseRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    setState(workspaceStore.reset());
  }, []);

  return {
    state,
    hydrated,
    updateState,
    signInDemo,
    signOutDemo,
    resetAll,
  };
}
