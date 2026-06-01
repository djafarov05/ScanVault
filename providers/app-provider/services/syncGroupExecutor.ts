import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import {
  clearAllSavedCodesInDb,
  deleteManySavedCodesInDb,
  upsertManySavedCodesInDb,
} from '@/features/qr-codes/services/SavedCodeService';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import {
  SYNC_BULK_ACTION_TYPES,
  SYNC_RECORD_STATUSES,
  type SyncMetadataById,
} from '@/shared/services/sync';

import type { SyncExecutionGroup } from '../types';
import { upsertSyncMetadataRecord } from '../utils/syncMetadata';
import { nowIso, pickNewestTimestamp } from '../utils/time';

export type SyncGroupExecutorContext = {
  savedCodesRef: MutableRefObject<SavedCode[]>;
  savedCodeSyncMetaByIdRef: MutableRefObject<SyncMetadataById>;
  commitSavedCodes: (
    updater: (currentSavedCodes: SavedCode[]) => SavedCode[],
    options?: { animate?: boolean },
  ) => void;
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>;
};

// This saved-code sync execution logic was implemented with GPT Codex-5.3 assistance (2026-04-20).
// Prompt: "Use offline-first local state with a sync queue and batch Supabase Edge Functions for saved-code upsert, delete, and clear operations."
// The result was reviewed, tested, and manually adjusted.
const getRemoteIds = (group: SyncExecutionGroup, metaById: SyncMetadataById) =>
  Array.from(
    new Set(
      group.items.map((queueItem) => {
        return queueItem.remoteId || metaById[queueItem.localId]?.remoteId || queueItem.localId;
      }),
    ),
  ).filter((value) => String(value || '').trim().length > 0);

const markGroupSynced = (
  group: SyncExecutionGroup,
  syncedAt: string,
  setMetaById: Dispatch<SetStateAction<SyncMetadataById>>,
) => {
  setMetaById((currentMetaById) => {
    let nextMetaById = { ...currentMetaById };
    for (const queueItem of group.items) {
      if (queueItem.localId === '*') continue;
      nextMetaById = upsertSyncMetadataRecord(nextMetaById, queueItem.localId, {
        remoteId: queueItem.localId,
        status: SYNC_RECORD_STATUSES.synced,
        updatedAt: syncedAt,
        deletedAt: null,
        lastError: null,
        retryCount: 0,
        lastSyncedAt: syncedAt,
      });
    }
    return nextMetaById;
  });
};

export const executeSyncGroup = async (
  group: SyncExecutionGroup,
  context: SyncGroupExecutorContext,
) => {
  if (group.actionType === SYNC_BULK_ACTION_TYPES.bulkUpsertSavedCodes) {
    const localSavedCodeMap = new Map(
      context.savedCodesRef.current.map((savedCode) => [savedCode.id, savedCode]),
    );
    const localSavedCodes = group.items
      .map((queueItem) => localSavedCodeMap.get(queueItem.localId))
      .filter((savedCode): savedCode is SavedCode => Boolean(savedCode));
    if (localSavedCodes.length === 0) return;

    const persistedSavedCodes = await upsertManySavedCodesInDb(localSavedCodes);
    const localSavedCodeById = new Map(
      localSavedCodes.map((savedCode) => [savedCode.id, savedCode]),
    );
    const syncedAt = nowIso();

    context.commitSavedCodes((currentSavedCodes) => {
      const nextSavedCodes = [...currentSavedCodes];
      for (const persistedSavedCode of persistedSavedCodes) {
        const localSavedCode = localSavedCodeById.get(persistedSavedCode.id);
        const normalizedPersistedSavedCode: SavedCode = {
          ...persistedSavedCode,
          updatedAt: pickNewestTimestamp(
            persistedSavedCode.updatedAt,
            localSavedCode?.updatedAt,
            syncedAt,
          ),
        };
        const localIndex = nextSavedCodes.findIndex(
          (savedCode) => savedCode.id === normalizedPersistedSavedCode.id,
        );
        if (localIndex >= 0) nextSavedCodes[localIndex] = normalizedPersistedSavedCode;
        else nextSavedCodes.unshift(normalizedPersistedSavedCode);
      }
      return nextSavedCodes;
    });
    markGroupSynced(group, syncedAt, context.setSavedCodeSyncMetaById);
    return;
  }

  if (group.actionType === SYNC_BULK_ACTION_TYPES.bulkDeleteSavedCodes) {
    await deleteManySavedCodesInDb(getRemoteIds(group, context.savedCodeSyncMetaByIdRef.current));
    context.setSavedCodeSyncMetaById((currentMetaById) => {
      const nextMetaById = { ...currentMetaById };
      for (const queueItem of group.items) delete nextMetaById[queueItem.localId];
      return nextMetaById;
    });
    return;
  }

  if (group.actionType === SYNC_BULK_ACTION_TYPES.deleteAllSavedCodes) {
    await clearAllSavedCodesInDb();
    context.setSavedCodeSyncMetaById({});
  }
};
