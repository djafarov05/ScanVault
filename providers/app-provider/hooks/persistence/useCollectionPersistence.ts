import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';
import type { SyncMetadataById, SyncQueueItem } from '@/shared/services/sync';

import { useDebouncedStoragePersistence } from './useDebouncedStoragePersistence';

type UseCollectionPersistenceOptions = {
  savedCodes: SavedCode[];
  syncQueue: SyncQueueItem[];
  savedCodeSyncMetaById: SyncMetadataById;
  isInitialized: boolean;
  isMountedRef: MutableRefObject<boolean>;
  setError: Dispatch<SetStateAction<string | null>>;
};

export const useCollectionPersistence = ({
  savedCodes,
  syncQueue,
  savedCodeSyncMetaById,
  isInitialized,
  isMountedRef,
  setError,
}: UseCollectionPersistenceOptions) => {
  const persistSavedCodes = useCallback(
    async (nextSavedCodes: SavedCode[]) => {
      try {
        await AsyncStorage.setItem(APP_STORAGE_KEYS.SAVED_CODES, JSON.stringify(nextSavedCodes));
      } catch {
        setError('Failed to save code');
      }
    },
    [setError],
  );

  const persistSyncQueue = useCallback(async (nextSyncQueue: SyncQueueItem[]) => {
    await AsyncStorage.setItem(APP_STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(nextSyncQueue));
  }, []);

  const persistSavedCodeSyncMeta = useCallback(async (nextMetaById: SyncMetadataById) => {
    await AsyncStorage.setItem(APP_STORAGE_KEYS.SAVED_CODE_SYNC_META, JSON.stringify(nextMetaById));
  }, []);

  useDebouncedStoragePersistence({
    value: savedCodes,
    isInitialized,
    isMountedRef,
    persist: persistSavedCodes,
  });
  useDebouncedStoragePersistence({
    value: syncQueue,
    isInitialized,
    isMountedRef,
    persist: persistSyncQueue,
  });
  useDebouncedStoragePersistence({
    value: savedCodeSyncMetaById,
    isInitialized,
    isMountedRef,
    persist: persistSavedCodeSyncMeta,
  });
};
