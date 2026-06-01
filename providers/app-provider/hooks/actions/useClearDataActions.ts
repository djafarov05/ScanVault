import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';
import type { SyncMetadataById, SyncQueueItem } from '@/shared/services/sync';

import type { ClearAllDataOptions } from '../../types';
import { nowIso } from '../../utils/time';

type UseClearDataActionsOptions = {
  isMountedRef: MutableRefObject<boolean>;
  commitSavedCodes: (
    updater: (currentSavedCodes: SavedCode[]) => SavedCode[],
    options?: { animate?: boolean },
  ) => void;
  queueSavedCodeDeleteAll: (updatedAtIso: string) => void;
  resetPendingOcrImports: () => void;
  setError: Dispatch<SetStateAction<string | null>>;
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>;
  setSyncQueue: Dispatch<SetStateAction<SyncQueueItem[]>>;
};

export const useClearDataActions = ({
  isMountedRef,
  commitSavedCodes,
  queueSavedCodeDeleteAll,
  resetPendingOcrImports,
  setError,
  setSavedCodeSyncMetaById,
  setSyncQueue,
}: UseClearDataActionsOptions) => {
  const clearAllData = useCallback(
    async (options?: ClearAllDataOptions) => {
      try {
        if (!isMountedRef.current) return;
        const shouldEnqueueDeletes = options?.localOnly !== true;

        if (shouldEnqueueDeletes) {
          const timestamp = nowIso();
          queueSavedCodeDeleteAll(timestamp);
        } else {
          setSyncQueue([]);
          setSavedCodeSyncMetaById({});
        }

        commitSavedCodes(() => []);
        resetPendingOcrImports();
        await AsyncStorage.removeItem(APP_STORAGE_KEYS.SAVED_CODES);
      } catch {
        setError('Failed to clear data');
      }
    },
    [
      commitSavedCodes,
      isMountedRef,
      queueSavedCodeDeleteAll,
      resetPendingOcrImports,
      setError,
      setSavedCodeSyncMetaById,
      setSyncQueue,
    ],
  );

  const clearSavedCodes = useCallback(async () => {
    try {
      if (!isMountedRef.current) return;
      const timestamp = nowIso();
      queueSavedCodeDeleteAll(timestamp);
      commitSavedCodes(() => [], { animate: true });
    } catch {
      setError('Failed to clear saved codes');
    }
  }, [commitSavedCodes, isMountedRef, queueSavedCodeDeleteAll, setError]);

  return { clearAllData, clearSavedCodes };
};
