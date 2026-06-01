import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import * as Network from 'expo-network';
import { AppState, Keyboard } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import {
  SYNC_MAX_RETRIES,
  SYNC_EVENT_DEBOUNCE_MS,
  SYNC_WATCHDOG_INTERVAL_MS,
  NETWORK_AVAILABILITY_POLL_INTERVAL_MS,
} from '../../constants';
import type { SyncTriggerReason } from '../../types';
import type { SyncEligibility, SyncQueueItem, SyncRuntimeState } from '@/shared/services/sync';
import { isWeb } from '@/shared/utils/Platform';
import {
  getBrowserNetworkOnlineStatus,
  isNetworkStateAvailable,
  type BrowserNetworkGlobals,
} from '../../utils/network';

type UseNetworkSyncEffectsOptions = {
  appMode: AppMode;
  isInitialized: boolean;
  isNetworkAvailable: boolean;
  isSignedIn: boolean;
  syncQueue: SyncQueueItem[];
  syncQueueRef: MutableRefObject<SyncQueueItem[]>;
  isMountedRef: MutableRefObject<boolean>;
  networkAvailabilityRef: MutableRefObject<boolean>;
  networkForcedOfflineRef: MutableRefObject<boolean>;
  previousCanSyncRef: MutableRefObject<boolean>;
  startupSyncRequestedRef: MutableRefObject<boolean>;
  syncWatchdogIntervalRef: MutableRefObject<ReturnType<typeof setInterval> | null>;
  getSyncEligibility: () => SyncEligibility;
  requestSyncRun: (reason: SyncTriggerReason, debounceMs?: number) => void;
  setAppModeState: Dispatch<SetStateAction<AppMode>>;
  setIsNetworkAvailable: Dispatch<SetStateAction<boolean>>;
  setOnboardingComplete: Dispatch<SetStateAction<boolean>>;
  setGlobalToast: Dispatch<SetStateAction<{ message: string; type: ToastStatus } | null>>;
  setSyncRuntimeState: Dispatch<SetStateAction<SyncRuntimeState>>;
  canUseRemoteFeatures: () => boolean;
};

export const useNetworkSyncEffects = ({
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
}: UseNetworkSyncEffectsOptions) => {
  useEffect(() => {
    let mounted = true;

    const applyNetworkAvailability = (isAvailable: boolean) => {
      const wasAvailable = networkAvailabilityRef.current;
      networkAvailabilityRef.current = isAvailable;
      setIsNetworkAvailable(isAvailable);
      if (isAvailable && !wasAvailable) {
        requestSyncRun('network_recovered', 250);
      }
    };

    const refreshNetworkAvailability = async () => {
      try {
        const networkState = await Network.getNetworkStateAsync();
        if (!mounted || !isMountedRef.current) return;
        applyNetworkAvailability(isNetworkStateAvailable(networkState));
      } catch {
        // Network state refresh is retried by the platform listener.
      }
    };

    void refreshNetworkAvailability();
    const subscription = Network.addNetworkStateListener((state) => {
      if (!mounted || !isMountedRef.current) return;
      applyNetworkAvailability(isNetworkStateAvailable(state));
    });
    const browserGlobals = globalThis as BrowserNetworkGlobals;
    const handleBrowserNetworkChange = () => {
      if (!mounted || !isMountedRef.current) return;
      const browserOnlineStatus = getBrowserNetworkOnlineStatus();
      if (browserOnlineStatus !== null) applyNetworkAvailability(browserOnlineStatus);
    };
    if (isWeb && browserGlobals.addEventListener) {
      browserGlobals.addEventListener('online', handleBrowserNetworkChange);
      browserGlobals.addEventListener('offline', handleBrowserNetworkChange);
    }
    const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        void refreshNetworkAvailability();
        return;
      }
      Keyboard.dismiss();
    });
    const pollInterval = setInterval(
      () => void refreshNetworkAvailability(),
      NETWORK_AVAILABILITY_POLL_INTERVAL_MS,
    );

    return () => {
      mounted = false;
      subscription.remove();
      if (isWeb && browserGlobals.removeEventListener) {
        browserGlobals.removeEventListener('online', handleBrowserNetworkChange);
        browserGlobals.removeEventListener('offline', handleBrowserNetworkChange);
      }
      appStateSubscription.remove();
      clearInterval(pollInterval);
    };
  }, [isMountedRef, networkAvailabilityRef, requestSyncRun, setIsNetworkAvailable]);

  useEffect(() => {
    if (!isInitialized) return;

    if (!isNetworkAvailable) {
      if (appMode !== APP_MODES.online || !isSignedIn) return;
      networkForcedOfflineRef.current = true;
      setAppModeState(APP_MODES.offline);
      setGlobalToast({
        message: 'Connection lost. Offline mode enabled.',
        type: TOAST_STATUSES.error,
      });
      return;
    }

    if (!networkForcedOfflineRef.current) return;
    if (!isSignedIn || appMode !== APP_MODES.offline) {
      networkForcedOfflineRef.current = false;
      return;
    }

    networkForcedOfflineRef.current = false;
    setAppModeState(APP_MODES.online);
    setOnboardingComplete(true);
    setGlobalToast({
      message: 'Connection restored. Online mode enabled.',
      type: TOAST_STATUSES.success,
    });
    void Promise.all([
      AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, APP_MODES.online),
      AsyncStorage.setItem(APP_STORAGE_KEYS.ONBOARDING_COMPLETE, 'true'),
    ])
      .then(() => requestSyncRun('eligibility_regained', 250))
      .catch(() => {});
  }, [
    appMode,
    isInitialized,
    isNetworkAvailable,
    isSignedIn,
    networkForcedOfflineRef,
    requestSyncRun,
    setAppModeState,
    setGlobalToast,
    setOnboardingComplete,
  ]);

  useEffect(() => {
    if (!isInitialized) return;

    const eligibility = getSyncEligibility();
    setSyncRuntimeState((currentState) => ({
      ...currentState,
      blockedReason: eligibility.reason,
      pendingCount: syncQueue.length,
    }));

    const didEligibilityBecomeReady = eligibility.canSync && !previousCanSyncRef.current;
    previousCanSyncRef.current = eligibility.canSync;
    if (!eligibility.canSync) return;

    if (!startupSyncRequestedRef.current) {
      startupSyncRequestedRef.current = true;
      requestSyncRun('startup', 200);
    }

    if (didEligibilityBecomeReady) {
      requestSyncRun('eligibility_regained', 250);
    } else if (syncQueue.length > 0) {
      requestSyncRun('queue_item_added', SYNC_EVENT_DEBOUNCE_MS);
    }
  }, [
    getSyncEligibility,
    isInitialized,
    previousCanSyncRef,
    requestSyncRun,
    setSyncRuntimeState,
    startupSyncRequestedRef,
    syncQueue.length,
  ]);

  useEffect(() => {
    if (!isInitialized) return;

    if (syncWatchdogIntervalRef.current) {
      clearInterval(syncWatchdogIntervalRef.current);
      syncWatchdogIntervalRef.current = null;
    }

    syncWatchdogIntervalRef.current = setInterval(() => {
      const hasPendingItems = syncQueueRef.current.some(
        (queueItem) => queueItem.retryCount < SYNC_MAX_RETRIES,
      );
      if (hasPendingItems) requestSyncRun('watchdog', 0);
    }, SYNC_WATCHDOG_INTERVAL_MS);

    return () => {
      if (syncWatchdogIntervalRef.current) {
        clearInterval(syncWatchdogIntervalRef.current);
        syncWatchdogIntervalRef.current = null;
      }
    };
  }, [isInitialized, requestSyncRun, syncQueueRef, syncWatchdogIntervalRef]);
};
