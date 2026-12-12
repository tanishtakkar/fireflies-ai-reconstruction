"use client";

import { useRouter } from "next/navigation";
import { OnboardingSplitLayout } from "@/components/onboarding/OnboardingSplitLayout";
import { Step1FeaturesLeft, Step1FeaturesRight } from "@/components/onboarding/Step1Features";
import {
  Step2MeetingSettingsLeft,
  Step2MeetingSettingsRight,
} from "@/components/onboarding/Step2MeetingSettings";
import { Step3RoleTitleLeft, Step3RoleTitleRight } from "@/components/onboarding/Step3RoleTitle";
import {
  Step4OptionalTrialLeft,
  Step4OptionalTrialRight,
} from "@/components/onboarding/Step4OptionalTrial";
import {
  Step5ConnectToolsLeft,
  Step5ConnectToolsRight,
} from "@/components/onboarding/Step5ConnectTools";
import { useWorkspaceState, type FeatureId } from "@/lib/workspace-store";

export default function OnboardingPage() {
  const router = useRouter();
  const { state, hydrated, updateState } = useWorkspaceState();

  const goToStep = (step: 1 | 2 | 3 | 4 | 5) => {
    updateState((prev) => ({ ...prev, onboardingStep: step }));
  };

  const handleToggleFeature = (id: FeatureId) => {
    updateState((prev) => {
      const exists = prev.selectedFeatures.includes(id);
      const nextSelected = exists
        ? prev.selectedFeatures.length > 1
          ? prev.selectedFeatures.filter((f) => f !== id)
          : prev.selectedFeatures
        : [...prev.selectedFeatures, id];
      return {
        ...prev,
        selectedFeatures: nextSelected,
        activeFeaturePreview: id,
      };
    });
  };

  const handleFocusPreview = (id: FeatureId) => {
    updateState((prev) =>
      prev.activeFeaturePreview === id ? prev : { ...prev, activeFeaturePreview: id },
    );
  };

  const finishOnboardingToDashboard = () => {
    updateState((prev) => ({
      ...prev,
      planTier: "free",
      onboardingCompleted: true,
    }));
    router.push("/dashboard");
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0C0E] text-sm text-[#9CA3AF]">
        Restoring your workspace onboarding state...
      </div>
    );
  }

  const step = state.onboardingStep;

  return (
    <OnboardingSplitLayout
      step={step}
      onBack={step > 1 ? () => goToStep((step - 1) as 1 | 2 | 3 | 4) : undefined}
      onClose={step === 4 ? finishOnboardingToDashboard : undefined}
      left={
        <>
          {step === 1 && (
            <Step1FeaturesLeft
              selectedFeatures={state.selectedFeatures}
              activePreview={state.activeFeaturePreview}
              onToggleFeature={handleToggleFeature}
              onFocusPreview={handleFocusPreview}
              onContinue={() => goToStep(2)}
            />
          )}

          {step === 2 && (
            <Step2MeetingSettingsLeft
              prefs={state.meetingPrefs}
              onChange={(meetingPrefs) => updateState((prev) => ({ ...prev, meetingPrefs }))}
              onContinue={() => goToStep(3)}
            />
          )}

          {step === 3 && (
            <Step3RoleTitleLeft
              role={state.role}
              jobTitle={state.jobTitle}
              onSelectRole={(role) =>
                updateState((prev) => ({
                  ...prev,
                  role,
                  jobTitle: prev.role === role ? prev.jobTitle : null,
                }))
              }
              onSelectTitle={(jobTitle) => updateState((prev) => ({ ...prev, jobTitle }))}
              onContinue={() => goToStep(4)}
            />
          )}

          {step === 4 && (
            <Step4OptionalTrialLeft
              onContinueFree={() => goToStep(5)}
              onGoToDashboardFree={finishOnboardingToDashboard}
            />
          )}

          {step === 5 && (
            <Step5ConnectToolsLeft
              connectedIntegrations={state.connectedIntegrations}
              onToggleIntegration={(slug) =>
                updateState((prev) => ({
                  ...prev,
                  connectedIntegrations: prev.connectedIntegrations.includes(slug)
                    ? prev.connectedIntegrations.filter((s) => s !== slug)
                    : [...prev.connectedIntegrations, slug],
                }))
              }
              onFinish={finishOnboardingToDashboard}
            />
          )}
        </>
      }
      right={
        <>
          {step === 1 && <Step1FeaturesRight activePreview={state.activeFeaturePreview} />}
          {step === 2 && <Step2MeetingSettingsRight />}
          {step === 3 && <Step3RoleTitleRight role={state.role} />}
          {step === 4 && <Step4OptionalTrialRight />}
          {step === 5 && (
            <Step5ConnectToolsRight connectedIntegrations={state.connectedIntegrations} />
          )}
        </>
      }
    />
  );
}
