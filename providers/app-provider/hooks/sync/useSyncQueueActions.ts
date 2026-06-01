import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import {
  enqueueSyncOperation,
  SYNC_ENTITY_TYPES,
  SYNC_OPERATION_TYPES,
  SYNC_RECORD_STATUSES,
  type SyncMetadataById,
  type SyncQueueItem,
} from '@/shared/services/sync';

import type { SyncTriggerReason } from '../../types';
import { upsertSyncMetadataRecord } from '../../utils/syncMetadata';

type UseSyncQueueActionsOptions = {
  savedCodeSyncMetaByIdRef: MutableRefObject<SyncMetadataById>;
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>;
  setSyncQueue: Dispatch<SetStateAction<SyncQueueItem[]>>;
  requestSyncRun: (reason: SyncTriggerReason, debounceMs?: number) => void;
};

export const useSyncQueueActions = ({
  savedCodeSyncMetaByIdRef,
  setSavedCodeSyncMetaById,
  setSyncQueue,
  requestSyncRun,
}: UseSyncQueueActionsOptions) => {
  const queueSavedCodeUpsert = useCallback(
    (savedCode: SavedCode, updatedAtIso: string) => {
      setSavedCodeSyncMetaById((currentMetaById) =>
        upsertSyncMetadataRecord(currentMetaById, savedCode.id, {
          remoteId: currentMetaById[savedCode.id]?.remoteId || savedCode.id,
          status: SYNC_RECORD_STATUSES.pending,
          updatedAt: updatedAtIso,
          deletedAt: null,
          lastError: null,
          retryCount: 0,
        }),
      );

      setSyncQueue((currentQueue) =>
        enqueueSyncOperation(currentQueue, {
          entityType: SYNC_ENTITY_TYPES.savedCode,
          operation: SYNC_OPERATION_TYPES.upsert,
          localId: savedCode.id,
          remoteId: savedCode.id,
          timestampIso: updatedAtIso,
        }),
      );
      requestSyncRun('queue_item_added');
    },
    [requestSyncRun, setSavedCodeSyncMetaById, setSyncQueue],
  );

  const queueSavedCodeDelete = useCallback(
    (savedCodeId: string, updatedAtIso: string) => {
      setSavedCodeSyncMetaById((currentMetaById) =>
        upsertSyncMetadataRecord(currentMetaById, savedCodeId, {
          status: SYNC_RECORD_STATUSES.deleted,
          updatedAt: updatedAtIso,
          deletedAt: updatedAtIso,
          lastError: null,
        }),
      );

      setSyncQueue((currentQueue) =>
        enqueueSyncOperation(currentQueue, {
          entityType: SYNC_ENTITY_TYPES.savedCode,
          operation: SYNC_OPERATION_TYPES.delete,
          localId: savedCodeId,
          remoteId: savedCodeSyncMetaByIdRef.current[savedCodeId]?.remoteId || savedCodeId,
          timestampIso: updatedAtIso,
        }),
      );
      requestSyncRun('queue_item_added');
    },
    [requestSyncRun, savedCodeSyncMetaByIdRef, setSavedCodeSyncMetaById, setSyncQueue],
  );

  const queueSavedCodeDeleteAll = useCallback(
    (updatedAtIso: string) => {
      setSavedCodeSyncMetaById({});
      setSyncQueue((currentQueue) =>
        enqueueSyncOperation(currentQueue, {
          entityType: SYNC_ENTITY_TYPES.savedCode,
          operation: SYNC_OPERATION_TYPES.deleteAll,
          localId: '*',
          timestampIso: updatedAtIso,
        }),
      );
      requestSyncRun('queue_item_added');
    },
    [requestSyncRun, setSavedCodeSyncMetaById, setSyncQueue],
  );

  return {
    queueSavedCodeUpsert,
    queueSavedCodeDelete,
    queueSavedCodeDeleteAll,
  };
};
