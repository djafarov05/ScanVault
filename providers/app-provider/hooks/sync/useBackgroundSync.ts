import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import {
  SYNC_RECORD_STATUSES,
  takeSyncQueueBatch,
  type SyncEligibility,
  type SyncMetadataById,
  type SyncQueueItem,
  type SyncRuntimeState,
} from '@/shared/services/sync';

import { FULL_RECONCILE_MIN_INTERVAL_MS, SYNC_BATCH_SIZE, SYNC_MAX_RETRIES } from '../../constants';
import type { SyncExecutionGroup, SyncTriggerReason } from '../../types';
import { executeSyncGroup, type SyncGroupExecutorContext } from '../../services/syncGroupExecutor';
import { buildSyncExecutionGroups } from '../../utils/syncExecution';
import { upsertSyncMetadataRecord } from '../../utils/syncMetadata';
import { nowIso } from '../../utils/time';

type UseBackgroundSyncOptions = SyncGroupExecutorContext & {
  syncQueueRef: MutableRefObject<SyncQueueItem[]>;
  isMountedRef: MutableRefObject<boolean>;
  isSyncingRef: MutableRefObject<boolean>;
  lastFullReconcileAtRef: MutableRefObject<number>;
  getSyncEligibility: () => SyncEligibility;
  runFullRemoteReconcile: () => Promise<void>;
  setSyncQueue: Dispatch<SetStateAction<SyncQueueItem[]>>;
  setSyncRuntimeState: Dispatch<SetStateAction<SyncRuntimeState>>;
  setError: Dispatch<SetStateAction<string | null>>;
};

const markGroupFailed = (
  group: SyncExecutionGroup,
  message: string,
  groupTimestamp: string,
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>,
) => {
  setSavedCodeSyncMetaById((currentMetaById) => {
    let nextMetaById = { ...currentMetaById };
    for (const queueItem of group.items) {
      if (queueItem.localId === '*') continue;
      nextMetaById = upsertSyncMetadataRecord(nextMetaById, queueItem.localId, {
        status: SYNC_RECORD_STATUSES.error,
        lastError: message,
        retryCount: queueItem.retryCount + 1,
        updatedAt: groupTimestamp,
      });
    }
    return nextMetaById;
  });
};

const shouldRunReconcile = (
  reason: SyncTriggerReason,
  syncedAnyGroups: boolean,
  queueLength: number,
  lastFullReconcileAt: number,
) => {
  const shouldReconcileByReason =
    reason === 'startup' || reason === 'eligibility_regained' || reason === 'network_recovered';
  const shouldReconcileBySyncCompletion = syncedAnyGroups && queueLength === 0;

  return (
    queueLength === 0 &&
    (shouldReconcileByReason || shouldReconcileBySyncCompletion) &&
    Date.now() - lastFullReconcileAt >= FULL_RECONCILE_MIN_INTERVAL_MS
  );
};

export const useBackgroundSync = (options: UseBackgroundSyncOptions) => {
  const {
    syncQueueRef,
    isMountedRef,
    isSyncingRef,
    lastFullReconcileAtRef,
    getSyncEligibility,
    runFullRemoteReconcile,
    setSyncQueue,
    setSyncRuntimeState,
    setSavedCodeSyncMetaById,
    setError,
  } = options;

  return useCallback(
    async (reason: SyncTriggerReason) => {
      if (!isMountedRef.current) return;

      const eligibility = getSyncEligibility();
      setSyncRuntimeState((currentState) => ({
        ...currentState,
        blockedReason: eligibility.reason,
      }));
      if (!eligibility.canSync || isSyncingRef.current) return;

      isSyncingRef.current = true;
      setSyncRuntimeState((currentState) => ({
        ...currentState,
        isSyncing: true,
        lastRunAt: nowIso(),
        blockedReason: null,
      }));

      try {
        let encounteredFailure = false;
        let syncedAnyGroups = false;

        while (true) {
          const queueBatch = takeSyncQueueBatch(syncQueueRef.current, SYNC_BATCH_SIZE).filter(
            (queueItem) => queueItem.retryCount < SYNC_MAX_RETRIES,
          );
          if (queueBatch.length === 0) break;

          const executionGroups = buildSyncExecutionGroups(queueBatch);
          if (executionGroups.length === 0) break;

          for (const group of executionGroups) {
            const groupItemIds = new Set(group.items.map((item) => item.id));
            const groupTimestamp = nowIso();

            try {
              await executeSyncGroup(group, options);
              const nextQueue = syncQueueRef.current.filter(
                (queueItem) => !groupItemIds.has(queueItem.id),
              );
              syncQueueRef.current = nextQueue;
              setSyncQueue(nextQueue);
              syncedAnyGroups = true;
            } catch (groupError) {
              const message =
                groupError instanceof Error ? groupError.message : 'Sync operation failed';
              encounteredFailure = true;

              const nextQueue = syncQueueRef.current.map((queueItem) =>
                groupItemIds.has(queueItem.id)
                  ? {
                      ...queueItem,
                      retryCount: queueItem.retryCount + 1,
                      lastError: message,
                      updatedAt: groupTimestamp,
                    }
                  : queueItem,
              );
              syncQueueRef.current = nextQueue;
              setSyncQueue(nextQueue);
              markGroupFailed(group, message, groupTimestamp, setSavedCodeSyncMetaById);

              if (group.items.some((queueItem) => queueItem.retryCount + 1 >= SYNC_MAX_RETRIES)) {
                setError(`Sync paused after repeated failures: ${message}`);
              }
              break;
            }
          }

          if (encounteredFailure || reason === 'watchdog') break;

          const hasMoreQueueItems = takeSyncQueueBatch(syncQueueRef.current, SYNC_BATCH_SIZE).some(
            (queueItem) => queueItem.retryCount < SYNC_MAX_RETRIES,
          );
          if (!hasMoreQueueItems) break;
        }

        if (
          shouldRunReconcile(
            reason,
            syncedAnyGroups,
            syncQueueRef.current.length,
            lastFullReconcileAtRef.current,
          )
        ) {
          await runFullRemoteReconcile();
          lastFullReconcileAtRef.current = Date.now();
        }

        setSyncRuntimeState((currentState) => ({
          ...currentState,
          isSyncing: false,
          lastSuccessAt: nowIso(),
          lastError: null,
          blockedReason: null,
          pendingCount: syncQueueRef.current.length,
        }));
      } catch (syncError) {
        const message = syncError instanceof Error ? syncError.message : 'Unexpected sync error';
        setSyncRuntimeState((currentState) => ({
          ...currentState,
          isSyncing: false,
          lastError: message,
          pendingCount: syncQueueRef.current.length,
        }));
      } finally {
        isSyncingRef.current = false;
      }
    },
    [
      getSyncEligibility,
      isMountedRef,
      isSyncingRef,
      lastFullReconcileAtRef,
      options,
      runFullRemoteReconcile,
      setError,
      setSavedCodeSyncMetaById,
      setSyncQueue,
      setSyncRuntimeState,
      syncQueueRef,
    ],
  );
};
