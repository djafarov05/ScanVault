import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import { fetchSavedCodesPageFromDb } from '@/features/qr-codes/services/SavedCodeService';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { SYNC_RECORD_STATUSES, type SyncMetadataById } from '@/shared/services/sync';

import { nowIso, pickNewestTimestamp } from '../../utils/time';

type UseRemoteReconcileOptions = {
  savedCodeSyncMetaByIdRef: MutableRefObject<SyncMetadataById>;
  commitSavedCodes: (
    updater: (currentSavedCodes: SavedCode[]) => SavedCode[],
    options?: { animate?: boolean },
  ) => void;
  setSavedCodeSyncMetaById: Dispatch<SetStateAction<SyncMetadataById>>;
};

export const useRemoteReconcile = ({
  savedCodeSyncMetaByIdRef,
  commitSavedCodes,
  setSavedCodeSyncMetaById,
}: UseRemoteReconcileOptions) => {
  return useCallback(async () => {
    const remoteSavedCodesPage = await fetchSavedCodesPageFromDb({
      page: 0,
      limit: 1000,
      sortBy: 'date',
      sortOrder: 'desc',
    });

    const remoteSavedCodeIds = new Set(remoteSavedCodesPage.items.map((savedCode) => savedCode.id));

    commitSavedCodes((currentSavedCodes) => {
      const localById = new Map(currentSavedCodes.map((savedCode) => [savedCode.id, savedCode]));
      const merged = [...currentSavedCodes];

      for (const remoteSavedCode of remoteSavedCodesPage.items) {
        const localSavedCode = localById.get(remoteSavedCode.id);
        const localMeta = savedCodeSyncMetaByIdRef.current[remoteSavedCode.id];
        const localTimestamp = pickNewestTimestamp(
          localMeta?.updatedAt,
          localSavedCode?.updatedAt,
          localSavedCode?.dateScanned,
        );
        const remoteTimestamp = pickNewestTimestamp(
          remoteSavedCode.updatedAt,
          remoteSavedCode.dateScanned,
        );

        if (
          localMeta &&
          (localMeta.status === SYNC_RECORD_STATUSES.pending ||
            localMeta.status === SYNC_RECORD_STATUSES.error) &&
          new Date(localTimestamp).getTime() > new Date(remoteTimestamp).getTime()
        ) {
          continue;
        }

        if (localSavedCode) {
          const index = merged.findIndex((savedCode) => savedCode.id === remoteSavedCode.id);
          if (index >= 0) {
            merged[index] = remoteSavedCode;
          }
        } else {
          merged.unshift(remoteSavedCode);
        }
      }

      return merged.filter((savedCode) => {
        const meta = savedCodeSyncMetaByIdRef.current[savedCode.id];
        if (
          meta &&
          (meta.status === SYNC_RECORD_STATUSES.pending ||
            meta.status === SYNC_RECORD_STATUSES.error)
        ) {
          return true;
        }
        return remoteSavedCodeIds.has(savedCode.id);
      });
    });

    const syncedAt = nowIso();
    setSavedCodeSyncMetaById((currentMetaById) => {
      const nextMetaById: SyncMetadataById = { ...currentMetaById };
      for (const remoteSavedCode of remoteSavedCodesPage.items) {
        nextMetaById[remoteSavedCode.id] = {
          localId: remoteSavedCode.id,
          remoteId: remoteSavedCode.id,
          status: SYNC_RECORD_STATUSES.synced,
          updatedAt: pickNewestTimestamp(
            remoteSavedCode.updatedAt,
            remoteSavedCode.dateScanned,
            syncedAt,
          ),
          lastSyncedAt: syncedAt,
          deletedAt: null,
          retryCount: 0,
          lastError: null,
        };
      }
      return nextMetaById;
    });
  }, [commitSavedCodes, savedCodeSyncMetaByIdRef, setSavedCodeSyncMetaById]);
};
