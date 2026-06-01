import { useAppContextValue } from './useAppContextValue';
import type { useProviderBaseState } from '../state/useProviderBaseState';

type UseAppProviderContextValueOptions<
  TSavedCodeActions extends object,
  TClearActions extends object,
  TSessionActions extends {
    setAppMode: (...args: any[]) => any;
    updateAuthState: (...args: any[]) => any;
  },
  TSettingsActions extends object,
  TPreferenceActions extends object,
> = {
  state: ReturnType<typeof useProviderBaseState>;
  savedCodeActions: TSavedCodeActions;
  clearActions: TClearActions;
  sessionActions: TSessionActions;
  settingsActions: TSettingsActions;
  preferenceActions: TPreferenceActions;
  reconcileLocalCacheWithRemoteTruth: () => Promise<void>;
  getSyncEligibility: () => unknown;
  canUseRemoteFeatures: () => boolean;
  clearError: () => void;
  setIsProcessingAI: (processing: boolean) => void;
  showToast: (message: string, type?: any) => void;
  hideToast: () => void;
};

export const useAppProviderContextValue = <
  TSavedCodeActions extends object,
  TClearActions extends object,
  TSessionActions extends {
    setAppMode: (...args: any[]) => any;
    updateAuthState: (...args: any[]) => any;
  },
  TSettingsActions extends object,
  TPreferenceActions extends object,
>({
  state,
  savedCodeActions,
  clearActions,
  sessionActions,
  settingsActions,
  preferenceActions,
  reconcileLocalCacheWithRemoteTruth,
  getSyncEligibility,
  canUseRemoteFeatures,
  clearError,
  setIsProcessingAI,
  showToast,
  hideToast,
}: UseAppProviderContextValueOptions<
  TSavedCodeActions,
  TClearActions,
  TSessionActions,
  TSettingsActions,
  TPreferenceActions
>) =>
  useAppContextValue({
    appMode: state.appMode,
    setAppMode: sessionActions.setAppMode,
    savedCodes: state.savedCodes,
    ...savedCodeActions,
    ...clearActions,
    updateAuthState: sessionActions.updateAuthState,
    reconcileLocalCacheWithRemoteTruth,
    isSignedIn: state.isSignedIn,
    isNetworkAvailable: state.isNetworkAvailable,
    syncEligibility: getSyncEligibility(),
    canUseRemoteFeatures: canUseRemoteFeatures(),
    canUseAiFeatures: canUseRemoteFeatures(),
    language: state.language,
    ...settingsActions,
    error: state.error,
    clearError,
    aiCategorizationEnabled: state.aiCategorizationEnabled,
    ...preferenceActions,
    swipeInteractionsEnabled: state.swipeInteractionsEnabled,
    swipeDeleteConfirmationEnabled: state.swipeDeleteConfirmationEnabled,
    isProcessingAI: state.isProcessingAI,
    setIsProcessingAI,
    syncRuntimeState: state.syncRuntimeState,
    syncQueue: state.syncQueue,
    ...state.ocrImports,
    showToast,
    hideToast,
    globalToast: state.globalToast,
    isLoading: state.isLoading,
    onboardingComplete: state.onboardingComplete,
  });
