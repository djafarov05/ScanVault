import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { inferSavedCodeType, resolveSavedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import i18n, { initI18n } from '@/i18n';
import { APP_LANGUAGES, type SupportedLanguage } from '@/shared/constants/App';
import { isAppMode, type AppMode } from '@/shared/constants/AppMode';
import { APP_STORAGE_KEYS, USER_SIGNED_IN_STORAGE_KEY } from '@/shared/constants/Storage';
import {
  getSyncQueueStorageReadyValue,
  type SyncMetadataById,
  type SyncQueueItem,
} from '@/shared/services/sync';

import { normalizeSyncMetadataById } from '../../utils/syncMetadata';

type UseAppHydrationOptions = {
  isMountedRef: MutableRefObject<boolean>;
  syncWatchdogIntervalRef: MutableRefObject<ReturnType<typeof setInterval> | null>;
  scheduledSyncTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
  savedCodesRef: MutableRefObject<SavedCode[]>;
  syncQueueRef: MutableRefObject<SyncQueueItem[]>;
  savedCodeSyncMetaByIdRef: MutableRefObject<SyncMetadataById>;
  setAppModeState: Dispatch<SetStateAction<AppMode>>;
  setSavedCodes: Dispatch<SetStateAction<SavedCode[]>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setOnboardingComplete: Dispatch<SetStateAction<boolean>>;
  setIsSignedIn: Dispatch<SetStateAction<boolean>>;
  setLanguageState: Dispatch<SetStateAction<SupportedLanguage>>;
  setAiCategorizationEnabledState: Dispatch<SetStateAction<boolean>>;
  setSwipeInteractionsEnabledState: Dispatch<SetStateAction<boolean>>;
  setSwipeDeleteConfirmationEnabledState: Dispatch<SetStateAction<boolean>>;
  setSyncQueue: Dispatch<SetStateAction<SyncQueueItem[]>>;
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>;
  setHasSeenOnlineSyncNotice: Dispatch<SetStateAction<boolean>>;
  setIsInitialized: Dispatch<SetStateAction<boolean>>;
};

const ignoreHydrationError = () => undefined;

export const useAppHydration = ({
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
}: UseAppHydrationOptions) => {
  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const [
          storedMode,
          storedCodes,
          storedOnboarding,
          storedSignIn,
          storedLanguage,
          storedAiCategorization,
          storedSwipeInteractions,
          storedSwipeDeleteConfirmation,
          storedSyncQueue,
          storedSavedCodeSyncMeta,
          storedOnlineSyncNoticeShown,
        ] = await Promise.all([
          AsyncStorage.getItem(APP_STORAGE_KEYS.APP_MODE),
          AsyncStorage.getItem(APP_STORAGE_KEYS.SAVED_CODES),
          AsyncStorage.getItem(APP_STORAGE_KEYS.ONBOARDING_COMPLETE),
          AsyncStorage.getItem(USER_SIGNED_IN_STORAGE_KEY),
          AsyncStorage.getItem(APP_STORAGE_KEYS.LANGUAGE),
          AsyncStorage.getItem(APP_STORAGE_KEYS.AI_CATEGORIZATION),
          AsyncStorage.getItem(APP_STORAGE_KEYS.SWIPE_INTERACTIONS),
          AsyncStorage.getItem(APP_STORAGE_KEYS.SWIPE_DELETE_CONFIRMATION),
          AsyncStorage.getItem(APP_STORAGE_KEYS.SYNC_QUEUE),
          AsyncStorage.getItem(APP_STORAGE_KEYS.SAVED_CODE_SYNC_META),
          AsyncStorage.getItem(APP_STORAGE_KEYS.ONLINE_SYNC_NOTICE_SHOWN),
        ]);

        if (!mounted) return;

        if (isAppMode(storedMode)) {
          setAppModeState(storedMode);
        }

        if (storedCodes) {
          try {
            const parsedCodes = JSON.parse(storedCodes);
            if (Array.isArray(parsedCodes)) {
              const normalizedSavedCodes = parsedCodes
                .filter((code): code is SavedCode => Boolean(code) && typeof code === 'object')
                .map((code) => {
                  const resolvedFormat = resolveSavedCodeFormat(code as Partial<SavedCode>);
                  return {
                    ...(code as SavedCode),
                    type: inferSavedCodeType(resolvedFormat),
                    codeFormat: resolvedFormat,
                  };
                });
              setSavedCodes(normalizedSavedCodes);
              savedCodesRef.current = normalizedSavedCodes;
            }
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedSyncQueue) {
          try {
            const parsedQueue = JSON.parse(storedSyncQueue);
            // Filter out any legacy expense sync items from previous app version
            const allItems = getSyncQueueStorageReadyValue(parsedQueue);
            const normalizedQueue = allItems.filter((item) => item.entityType !== 'expense');
            setSyncQueue(normalizedQueue);
            syncQueueRef.current = normalizedQueue;
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedSavedCodeSyncMeta) {
          try {
            const parsedMeta = JSON.parse(storedSavedCodeSyncMeta);
            const normalizedMeta = normalizeSyncMetadataById(parsedMeta);
            setSavedCodeSyncMetaById(normalizedMeta);
            savedCodeSyncMetaByIdRef.current = normalizedMeta;
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedOnlineSyncNoticeShown !== null) {
          setHasSeenOnlineSyncNotice(storedOnlineSyncNoticeShown === 'true');
        }

        if (storedOnboarding) {
          try {
            setOnboardingComplete(JSON.parse(storedOnboarding));
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedSignIn) {
          try {
            setIsSignedIn(JSON.parse(storedSignIn));
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedLanguage) {
          try {
            const parsedLanguage = JSON.parse(storedLanguage);
            const foundLanguage = APP_LANGUAGES.find((l) => l.code === parsedLanguage.code);
            if (foundLanguage) {
              setLanguageState(foundLanguage);
              try {
                await initI18n();
                if (i18n.isInitialized) {
                  await i18n.changeLanguage(foundLanguage.code);
                }
              } catch {
                ignoreHydrationError();
              }
            }
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedAiCategorization !== null) {
          try {
            setAiCategorizationEnabledState(JSON.parse(storedAiCategorization));
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedSwipeInteractions !== null) {
          try {
            setSwipeInteractionsEnabledState(JSON.parse(storedSwipeInteractions));
          } catch {
            ignoreHydrationError();
          }
        }

        if (storedSwipeDeleteConfirmation !== null) {
          try {
            setSwipeDeleteConfirmationEnabledState(JSON.parse(storedSwipeDeleteConfirmation));
          } catch {
            ignoreHydrationError();
          }
        }

        setIsInitialized(true);
      } catch {
        ignoreHydrationError();
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      if (syncWatchdogIntervalRef.current) {
        clearInterval(syncWatchdogIntervalRef.current);
        syncWatchdogIntervalRef.current = null;
      }
      if (scheduledSyncTimerRef.current) {
        clearTimeout(scheduledSyncTimerRef.current);
        scheduledSyncTimerRef.current = null;
      }
      mounted = false;
      isMountedRef.current = false;
    };
  }, []);
};
