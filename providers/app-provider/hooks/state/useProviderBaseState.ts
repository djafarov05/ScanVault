import { useEffect, useRef, useState } from 'react';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { APP_LANGUAGES } from '@/shared/constants/App';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import type { ToastStatus } from '@/shared/constants/Toast';
import type { SyncMetadataById, SyncQueueItem, SyncRuntimeState } from '@/shared/services/sync';

import type { SyncTriggerReason } from '../../types';
import { useAppHydration } from '../persistence/useAppHydration';
import { useLatestRef } from '../context/useLatestRef';
import { usePendingOcrImports } from './usePendingOcrImports';

export const useProviderBaseState = () => {
  const [appMode, setAppModeState] = useState<AppMode>(APP_MODES.offline);
  const [savedCodes, setSavedCodes] = useState<SavedCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [language, setLanguageState] = useState(APP_LANGUAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const [aiCategorizationEnabled, setAiCategorizationEnabledState] = useState(true);
  const [swipeInteractionsEnabled, setSwipeInteractionsEnabledState] = useState(true);
  const [swipeDeleteConfirmationEnabled, setSwipeDeleteConfirmationEnabledState] = useState(true);
  const [isProcessingAI, setIsProcessingAIState] = useState(false);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [savedCodeSyncMetaById, setSavedCodeSyncMetaById] = useState<SyncMetadataById>({});
  const [isNetworkAvailable, setIsNetworkAvailable] = useState(true);
  const [hasSeenOnlineSyncNotice, setHasSeenOnlineSyncNotice] = useState(false);
  const [syncRuntimeState, setSyncRuntimeState] = useState<SyncRuntimeState>({
    isSyncing: false,
    pendingCount: 0,
    lastRunAt: null,
    lastSuccessAt: null,
    lastError: null,
    blockedReason: 'not_initialized',
    isNetworkAvailable: true,
  });
  const [isInitialized, setIsInitialized] = useState(false);
  const [globalToast, setGlobalToast] = useState<{ message: string; type: ToastStatus } | null>(
    null,
  );

  const isMountedRef = useRef(true);
  const savedCodesRef = useLatestRef(savedCodes);
  const syncQueueRef = useLatestRef(syncQueue);
  const savedCodeSyncMetaByIdRef = useLatestRef(savedCodeSyncMetaById);
  const isSyncingRef = useRef(false);
  const lastFullReconcileAtRef = useRef(0);
  const syncWatchdogIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scheduledSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduledSyncReasonRef = useRef<string | null>(null);
  const runBackgroundSyncRef = useRef<((reason: SyncTriggerReason) => Promise<void>) | null>(null);
  const previousCanSyncRef = useRef(false);
  const startupSyncRequestedRef = useRef(false);
  const networkForcedOfflineRef = useRef(false);
  const networkAvailabilityRef = useRef(isNetworkAvailable);
  const invalidSessionHandlingRef = useRef(false);
  const ocrImports = usePendingOcrImports(isMountedRef);

  useAppHydration({
    isMountedRef,
    syncWatchdogIntervalRef,
    scheduledSyncTimerRef,
    savedCodesRef,
    syncQueueRef,
    savedCodeSyncMetaByIdRef,
    setAppModeState,
    setSavedCodes,
    setIsLoading,
    setOnboardingComplete,
    setIsSignedIn,
    setLanguageState,
    setAiCategorizationEnabledState,
    setSwipeInteractionsEnabledState,
    setSwipeDeleteConfirmationEnabledState,
    setSyncQueue,
    setSavedCodeSyncMetaById,
    setHasSeenOnlineSyncNotice,
    setIsInitialized,
  });

  useEffect(() => {
    setSyncRuntimeState((currentState) => ({
      ...currentState,
      pendingCount: syncQueue.length,
    }));
  }, [syncQueue]);

  useEffect(() => {
    networkAvailabilityRef.current = isNetworkAvailable;
    setSyncRuntimeState((currentState) => ({
      ...currentState,
      isNetworkAvailable,
    }));
  }, [isNetworkAvailable]);

  return {
    appMode,
    setAppModeState,
    savedCodes,
    setSavedCodes,
    isLoading,
    setIsLoading,
    onboardingComplete,
    setOnboardingComplete,
    isSignedIn,
    setIsSignedIn,
    language,
    setLanguageState,
    error,
    setError,
    aiCategorizationEnabled,
    setAiCategorizationEnabledState,
    swipeInteractionsEnabled,
    setSwipeInteractionsEnabledState,
    swipeDeleteConfirmationEnabled,
    setSwipeDeleteConfirmationEnabledState,
    isProcessingAI,
    setIsProcessingAIState,
    syncQueue,
    setSyncQueue,
    savedCodeSyncMetaById,
    setSavedCodeSyncMetaById,
    isNetworkAvailable,
    setIsNetworkAvailable,
    hasSeenOnlineSyncNotice,
    setHasSeenOnlineSyncNotice,
    syncRuntimeState,
    setSyncRuntimeState,
    isInitialized,
    globalToast,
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
  };
};
