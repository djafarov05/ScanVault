import { useCallback, useEffect } from 'react';

import { useAuth } from '@/providers/auth-provider';
import type { AppMode } from '@/shared/constants/AppMode';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import { computeSyncEligibility } from '@/shared/services/sync';

import { useBackgroundSync } from '../sync/useBackgroundSync';
import { useClearDataActions } from '../actions/useClearDataActions';
import { useCollectionPersistence } from '../persistence/useCollectionPersistence';
import { useAppProviderContextValue } from './useAppProviderContextValue';
import { useNetworkSyncEffects } from '../sync/useNetworkSyncEffects';
import { usePreferenceActions } from '../actions/usePreferenceActions';
import { useProviderBaseState } from '../state/useProviderBaseState';
import { useProviderCommitters } from './useProviderCommitters';
import { useRemoteReconcile } from '../sync/useRemoteReconcile';
import { useSavedCodeCollectionActions } from '../actions/useSavedCodeCollectionActions';
import { useSessionActions } from '../actions/useSessionActions';
import { useSettingsActions } from '../actions/useSettingsActions';
import { useSyncScheduler } from '../sync/useSyncScheduler';
import { useSyncQueueActions } from '../sync/useSyncQueueActions';

export const useAppProviderValue = () => {
  const { signOut, isAuthenticated, loading: authLoading } = useAuth();
  const state = useProviderBaseState();
  const {
    appMode,
    setAppModeState,
    savedCodes,
    setSavedCodes,
    setOnboardingComplete,
    isSignedIn,
    setIsSignedIn,
    setLanguageState,
    setError,
    setAiCategorizationEnabledState,
    setSwipeInteractionsEnabledState,
    setSwipeDeleteConfirmationEnabledState,
    setIsProcessingAIState,
    syncQueue,
    setSyncQueue,
    savedCodeSyncMetaById,
    setSavedCodeSyncMetaById,
    isNetworkAvailable,
    setIsNetworkAvailable,
    hasSeenOnlineSyncNotice,
    setHasSeenOnlineSyncNotice,
    setSyncRuntimeState,
    isInitialized,
    setGlobalToast,
    isMountedRef,
    savedCodesRef,
    syncQueueRef,
    savedCodeSyncMetaByIdRef,
    isSyncingRef,
    lastFullReconcileAtRef,
    syncWatchdogIntervalRef,
    scheduledSyncTimerRef,
    scheduledSyncReasonRef,
    runBackgroundSyncRef,
    previousCanSyncRef,
    startupSyncRequestedRef,
    networkForcedOfflineRef,
    networkAvailabilityRef,
    invalidSessionHandlingRef,
    ocrImports,
  } = state;

  const getSyncEligibility = useCallback(
    (overrides?: Partial<{ appMode: AppMode; isSignedIn: boolean; isNetworkAvailable: boolean }>) =>
      computeSyncEligibility({
        isInitialized,
        appMode: overrides?.appMode ?? appMode,
        isSignedIn: overrides?.isSignedIn ?? isSignedIn,
        isNetworkAvailable: overrides?.isNetworkAvailable ?? isNetworkAvailable,
      }),
    [appMode, isInitialized, isNetworkAvailable, isSignedIn],
  );
  const canUseRemoteFeatures = useCallback(
    () => getSyncEligibility().canSync,
    [getSyncEligibility],
  );

  const requestSyncRun = useSyncScheduler({
    isInitialized,
    isMountedRef,
    runBackgroundSyncRef,
    scheduledSyncReasonRef,
    scheduledSyncTimerRef,
  });
  const { commitSavedCodes } = useProviderCommitters({
    isMountedRef,
    setSavedCodes,
  });

  useCollectionPersistence({
    savedCodes,
    syncQueue,
    savedCodeSyncMetaById,
    isInitialized,
    isMountedRef,
    setError,
  });

  const syncQueueActions = useSyncQueueActions({
    savedCodeSyncMetaByIdRef,
    setSavedCodeSyncMetaById,
    setSyncQueue,
    requestSyncRun,
  });
  const savedCodeActions = useSavedCodeCollectionActions({
    isMountedRef,
    commitSavedCodes,
    queueSavedCodeUpsert: syncQueueActions.queueSavedCodeUpsert,
    queueSavedCodeDelete: syncQueueActions.queueSavedCodeDelete,
  });
  const runFullRemoteReconcile = useRemoteReconcile({
    savedCodeSyncMetaByIdRef,
    commitSavedCodes,
    setSavedCodeSyncMetaById,
  });

  const runBackgroundSync = useBackgroundSync({
    savedCodesRef,
    syncQueueRef,
    savedCodeSyncMetaByIdRef,
    isMountedRef,
    isSyncingRef,
    lastFullReconcileAtRef,
    getSyncEligibility,
    runFullRemoteReconcile,
    commitSavedCodes,
    setSavedCodeSyncMetaById,
    setSyncQueue,
    setSyncRuntimeState,
    setError,
  });
  useEffect(() => {
    runBackgroundSyncRef.current = runBackgroundSync;
  }, [runBackgroundSync]);

  useNetworkSyncEffects({
    appMode,
    isInitialized,
    isNetworkAvailable,
    isSignedIn,
    syncQueue,
    syncQueueRef,
    isMountedRef,
    networkAvailabilityRef,
    networkForcedOfflineRef,
    previousCanSyncRef,
    startupSyncRequestedRef,
    syncWatchdogIntervalRef,
    getSyncEligibility,
    requestSyncRun,
    setAppModeState,
    setIsNetworkAvailable,
    setOnboardingComplete,
    setGlobalToast,
    setSyncRuntimeState,
    canUseRemoteFeatures,
  });

  const sessionActions = useSessionActions({
    appMode,
    authLoading,
    hasSeenOnlineSyncNotice,
    isAuthenticated,
    isInitialized,
    isMountedRef,
    isNetworkAvailable,
    isSignedIn,
    invalidSessionHandlingRef,
    networkForcedOfflineRef,
    signOut,
    requestSyncRun,
    setAppModeState,
    setError,
    setGlobalToast,
    setHasSeenOnlineSyncNotice,
    setIsSignedIn,
    setOnboardingComplete,
  });
  const settingsActions = useSettingsActions({
    isMountedRef,
    setError,
    setLanguageState,
  });
  const preferenceActions = usePreferenceActions({
    isMountedRef,
    setAiCategorizationEnabledState,
    setSwipeInteractionsEnabledState,
    setSwipeDeleteConfirmationEnabledState,
    setError,
  });
  const clearActions = useClearDataActions({
    isMountedRef,
    commitSavedCodes,
    queueSavedCodeDeleteAll: syncQueueActions.queueSavedCodeDeleteAll,
    resetPendingOcrImports: ocrImports.resetPendingOcrImports,
    setError,
    setSavedCodeSyncMetaById,
    setSyncQueue,
  });

  const clearError = useCallback(() => setError(null), []);
  const setIsProcessingAI = useCallback((processing: boolean) => {
    if (isMountedRef.current) setIsProcessingAIState(processing);
  }, []);
  const showToast = useCallback((message: string, type: ToastStatus = TOAST_STATUSES.error) => {
    if (isMountedRef.current) setGlobalToast({ message, type });
  }, []);
  const hideToast = useCallback(() => {
    if (isMountedRef.current) setGlobalToast(null);
  }, []);

  return useAppProviderContextValue({
    state,
    savedCodeActions,
    clearActions,
    sessionActions,
    settingsActions,
    preferenceActions,
    reconcileLocalCacheWithRemoteTruth: runFullRemoteReconcile,
    getSyncEligibility,
    canUseRemoteFeatures,
    clearError,
    setIsProcessingAI,
    showToast,
    hideToast,
  });
};
