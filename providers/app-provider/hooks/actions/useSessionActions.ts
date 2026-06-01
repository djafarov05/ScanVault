import { useCallback, useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

import i18n from '@/i18n';
import { APP_MODES, isAppMode, type AppMode } from '@/shared/constants/AppMode';
import { ROUTES } from '@/shared/constants/Routes';
import { APP_STORAGE_KEYS, USER_SIGNED_IN_STORAGE_KEY } from '@/shared/constants/Storage';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import {
  registerUnauthorizedSessionHandler,
  resetUnauthorizedSessionHandling,
  UNAUTHORIZED_SESSION_MESSAGE,
} from '@/shared/services/auth/UnauthorizedSessionService';

import type { SyncTriggerReason } from '../../types';

type UseSessionActionsOptions = {
  appMode: AppMode;
  authLoading: boolean;
  hasSeenOnlineSyncNotice: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isMountedRef: MutableRefObject<boolean>;
  isNetworkAvailable: boolean;
  isSignedIn: boolean;
  invalidSessionHandlingRef: MutableRefObject<boolean>;
  networkForcedOfflineRef: MutableRefObject<boolean>;
  signOut: () => Promise<unknown>;
  requestSyncRun: (reason: SyncTriggerReason, debounceMs?: number) => void;
  setAppModeState: Dispatch<SetStateAction<AppMode>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setGlobalToast: Dispatch<SetStateAction<{ message: string; type: ToastStatus } | null>>;
  setHasSeenOnlineSyncNotice: Dispatch<SetStateAction<boolean>>;
  setIsSignedIn: Dispatch<SetStateAction<boolean>>;
  setOnboardingComplete: Dispatch<SetStateAction<boolean>>;
};

type SetAppModeOptions = {
  completeOnboarding?: boolean;
};

export const useSessionActions = ({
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
}: UseSessionActionsOptions) => {
  const forceLogoutToOfflineMode = useCallback(async () => {
    if (invalidSessionHandlingRef.current) return;

    invalidSessionHandlingRef.current = true;
    try {
      try {
        await signOut();
      } catch {
        // Best-effort remote sign-out before falling back to offline mode.
      }

      if (!isMountedRef.current) return;

      setIsSignedIn(false);
      setAppModeState(APP_MODES.offline);
      networkForcedOfflineRef.current = false;
      setGlobalToast({
        message: i18n.t('auth.sessionExpiredOffline', {
          defaultValue: UNAUTHORIZED_SESSION_MESSAGE,
        }),
        type: TOAST_STATUSES.error,
      });

      await Promise.all([
        AsyncStorage.setItem(USER_SIGNED_IN_STORAGE_KEY, 'false'),
        AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, APP_MODES.offline),
      ]);

      try {
        router.replace(ROUTES.tabsQrManager);
      } catch {
        // Navigation may fail if the route tree is not ready.
      }
    } finally {
      invalidSessionHandlingRef.current = false;
    }
  }, [
    invalidSessionHandlingRef,
    isMountedRef,
    networkForcedOfflineRef,
    setAppModeState,
    setGlobalToast,
    setIsSignedIn,
    signOut,
  ]);

  useEffect(
    () => registerUnauthorizedSessionHandler(forceLogoutToOfflineMode),
    [forceLogoutToOfflineMode],
  );

  useEffect(() => {
    if (!isInitialized || authLoading || isAuthenticated) return;
    if (!isSignedIn) return;

    setIsSignedIn(false);
    setAppModeState(APP_MODES.offline);
    networkForcedOfflineRef.current = false;
    void Promise.all([
      AsyncStorage.setItem(USER_SIGNED_IN_STORAGE_KEY, 'false'),
      AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, APP_MODES.offline),
    ]).catch(() => {});
  }, [
    appMode,
    authLoading,
    isAuthenticated,
    isInitialized,
    isSignedIn,
    networkForcedOfflineRef,
    setAppModeState,
    setIsSignedIn,
  ]);

  const setAppMode = useCallback(
    async (mode: AppMode, options?: SetAppModeOptions) => {
      if (!isAppMode(mode)) return;

      try {
        if (!isMountedRef.current) return;
        if (mode === APP_MODES.online && !isNetworkAvailable && isSignedIn) {
          networkForcedOfflineRef.current = true;
          setAppModeState(APP_MODES.offline);
          await AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, APP_MODES.offline);
          return;
        }

        setAppModeState(mode);
        networkForcedOfflineRef.current = false;
        const shouldShowOnlineNotice = mode === APP_MODES.online && !hasSeenOnlineSyncNotice;
        const shouldCompleteOnboarding = options?.completeOnboarding !== false;
        await Promise.all([
          AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, mode),
          AsyncStorage.setItem(
            APP_STORAGE_KEYS.ONBOARDING_COMPLETE,
            shouldCompleteOnboarding.toString(),
          ),
          ...(shouldShowOnlineNotice
            ? [AsyncStorage.setItem(APP_STORAGE_KEYS.ONLINE_SYNC_NOTICE_SHOWN, 'true')]
            : []),
        ]);

        if (shouldShowOnlineNotice) {
          setHasSeenOnlineSyncNotice(true);
          setGlobalToast({
            message:
              'Online mode enabled. Local changes will synchronize automatically when network and auth are available.',
            type: TOAST_STATUSES.success,
          });
        }

        if (isMountedRef.current) setOnboardingComplete(shouldCompleteOnboarding);
      } catch {
        setError('Failed to save app mode');
      }
    },
    [
      hasSeenOnlineSyncNotice,
      isMountedRef,
      isNetworkAvailable,
      isSignedIn,
      networkForcedOfflineRef,
      setAppModeState,
      setError,
      setGlobalToast,
      setHasSeenOnlineSyncNotice,
      setOnboardingComplete,
    ],
  );

  const updateAuthState = useCallback(
    async (authenticated: boolean) => {
      try {
        if (!isMountedRef.current) return;
        setIsSignedIn(authenticated);
        if (authenticated) resetUnauthorizedSessionHandling();
        const shouldForceOffline = authenticated && !isNetworkAvailable;
        networkForcedOfflineRef.current = shouldForceOffline;
        const nextAppMode =
          authenticated && !shouldForceOffline ? APP_MODES.online : APP_MODES.offline;
        setAppModeState(nextAppMode);
        await Promise.all([
          AsyncStorage.setItem(USER_SIGNED_IN_STORAGE_KEY, authenticated.toString()),
          AsyncStorage.setItem(APP_STORAGE_KEYS.APP_MODE, nextAppMode),
          ...(authenticated
            ? [AsyncStorage.setItem(APP_STORAGE_KEYS.ONBOARDING_COMPLETE, 'true')]
            : []),
        ]);
        if (isMountedRef.current && authenticated) {
          setOnboardingComplete(true);
          requestSyncRun('eligibility_regained', 250);
        }
      } catch {
        setError('Failed to update authentication state');
      }
    },
    [
      isMountedRef,
      isNetworkAvailable,
      networkForcedOfflineRef,
      requestSyncRun,
      setAppModeState,
      setError,
      setIsSignedIn,
      setOnboardingComplete,
    ],
  );

  return {
    setAppMode,
    updateAuthState,
  };
};
