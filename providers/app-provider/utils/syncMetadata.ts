import {
  SYNC_RECORD_STATUSES,
  type SyncEntityMetadata,
  type SyncMetadataById,
} from '@/shared/services/sync';

import { nowIso } from './time';

export const normalizeSyncMetadataById = (value: unknown): SyncMetadataById => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const entries = Object.entries(value as Record<string, unknown>);
  const nextValue: SyncMetadataById = {};
  for (const [rawId, rawMeta] of entries) {
    const localId = String(rawId || '').trim();
    if (!localId || !rawMeta || typeof rawMeta !== 'object') {
      continue;
    }

    const candidate = rawMeta as Partial<SyncEntityMetadata>;
    nextValue[localId] = {
      localId,
      remoteId: String(candidate.remoteId || '').trim() || null,
      status:
        candidate.status === SYNC_RECORD_STATUSES.synced ||
        candidate.status === SYNC_RECORD_STATUSES.error ||
        candidate.status === SYNC_RECORD_STATUSES.deleted
          ? candidate.status
          : SYNC_RECORD_STATUSES.pending,
      updatedAt: String(candidate.updatedAt || '').trim() || nowIso(),
      lastSyncedAt: String(candidate.lastSyncedAt || '').trim() || null,
      deletedAt: String(candidate.deletedAt || '').trim() || null,
      retryCount: Number.isFinite(candidate.retryCount) ? Number(candidate.retryCount) : 0,
      lastError: String(candidate.lastError || '').trim() || null,
    };
  }

  return nextValue;
};

export const upsertSyncMetadataRecord = (
  currentMetaById: SyncMetadataById,
  localId: string,
  patch: Partial<SyncEntityMetadata>,
): SyncMetadataById => {
  const normalizedLocalId = String(localId || '').trim();
  if (!normalizedLocalId) {
    return currentMetaById;
  }

  const existingMeta = currentMetaById[normalizedLocalId];
  const nextMeta: SyncEntityMetadata = {
    localId: normalizedLocalId,
    remoteId:
      String(patch.remoteId ?? existingMeta?.remoteId ?? '').trim() ||
      existingMeta?.remoteId ||
      null,
    status: patch.status || existingMeta?.status || SYNC_RECORD_STATUSES.pending,
    updatedAt: String(patch.updatedAt || existingMeta?.updatedAt || '').trim() || nowIso(),
    lastSyncedAt: String(patch.lastSyncedAt ?? existingMeta?.lastSyncedAt ?? '').trim() || null,
    deletedAt: String(patch.deletedAt ?? existingMeta?.deletedAt ?? '').trim() || null,
    retryCount: Number.isFinite(patch.retryCount)
      ? Number(patch.retryCount)
      : Number.isFinite(existingMeta?.retryCount)
        ? Number(existingMeta?.retryCount)
        : 0,
    lastError: String(patch.lastError ?? existingMeta?.lastError ?? '').trim() || null,
  };

  return {
    ...currentMetaById,
    [normalizedLocalId]: nextMeta,
  };
};
