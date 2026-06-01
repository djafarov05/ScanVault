import { createClientId } from '@/shared/utils/Id';
import type {
  SyncEntityType,
  SyncOperationType,
  SyncQueueItem,
} from '@/shared/services/sync/types';
import { SYNC_OPERATION_TYPES } from '@/shared/services/sync/types';

type EnqueueSyncOperationInput = {
  entityType: SyncEntityType;
  operation: SyncOperationType;
  localId: string;
  remoteId?: string | null;
  timestampIso?: string;
};

const normalizeId = (value: unknown): string => String(value ?? '').trim();
const isValidEntityType = (value: string): value is SyncEntityType =>
  value === 'expense' || value === 'saved_code';
const isValidOperationType = (value: string): value is SyncOperationType =>
  value === SYNC_OPERATION_TYPES.upsert ||
  value === SYNC_OPERATION_TYPES.delete ||
  value === SYNC_OPERATION_TYPES.deleteAll;

const sortQueue = (queue: SyncQueueItem[]): SyncQueueItem[] =>
  [...queue].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

export const getSyncQueueStorageReadyValue = (value: unknown): SyncQueueItem[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  const normalizedItems = value
    .map((item): SyncQueueItem | null => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const candidate = item as Partial<SyncQueueItem>;
      const localId = normalizeId(candidate.localId);
      const entityType = normalizeId(candidate.entityType) as SyncEntityType;
      const operation = normalizeId(candidate.operation) as SyncOperationType;
      if (!isValidEntityType(entityType) || !isValidOperationType(operation)) {
        return null;
      }

      const requiresLocalId = operation !== SYNC_OPERATION_TYPES.deleteAll;
      if (requiresLocalId && !localId) {
        return null;
      }

      return {
        id: normalizeId(candidate.id) || createClientId(),
        entityType,
        operation,
        localId: localId || '*',
        remoteId: normalizeId(candidate.remoteId) || null,
        createdAt:
          normalizeId(candidate.createdAt) ||
          normalizeId(candidate.updatedAt) ||
          new Date().toISOString(),
        updatedAt: normalizeId(candidate.updatedAt) || new Date().toISOString(),
        retryCount: Number.isFinite(candidate.retryCount) ? Number(candidate.retryCount) : 0,
        lastError: normalizeId(candidate.lastError) || null,
      };
    })
    .filter((item): item is SyncQueueItem => Boolean(item));

  return sortQueue(normalizedItems);
};

export const enqueueSyncOperation = (
  currentQueue: SyncQueueItem[],
  input: EnqueueSyncOperationInput,
): SyncQueueItem[] => {
  const localId = normalizeId(input.localId);
  if (!localId) {
    return currentQueue;
  }

  const timestampIso = normalizeId(input.timestampIso) || new Date().toISOString();
  const remoteId = normalizeId(input.remoteId) || null;

  if (input.operation === SYNC_OPERATION_TYPES.deleteAll) {
    const queueWithoutEntity = currentQueue.filter(
      (queueItem) => queueItem.entityType !== input.entityType,
    );
    return sortQueue([
      ...queueWithoutEntity,
      {
        id: createClientId(),
        entityType: input.entityType,
        operation: SYNC_OPERATION_TYPES.deleteAll,
        localId: '*',
        remoteId: null,
        createdAt: timestampIso,
        updatedAt: timestampIso,
        retryCount: 0,
        lastError: null,
      },
    ]);
  }

  const queueWithoutDeleteAll = currentQueue.filter(
    (queueItem) =>
      !(
        queueItem.entityType === input.entityType &&
        queueItem.operation === SYNC_OPERATION_TYPES.deleteAll
      ),
  );

  const existingIndex = queueWithoutDeleteAll.findIndex(
    (queueItem) =>
      queueItem.entityType === input.entityType &&
      queueItem.localId === localId &&
      queueItem.operation !== SYNC_OPERATION_TYPES.deleteAll,
  );

  if (existingIndex < 0) {
    return sortQueue([
      ...queueWithoutDeleteAll,
      {
        id: createClientId(),
        entityType: input.entityType,
        operation: input.operation,
        localId,
        remoteId,
        createdAt: timestampIso,
        updatedAt: timestampIso,
        retryCount: 0,
        lastError: null,
      },
    ]);
  }

  const existingItem = currentQueue[existingIndex];
  if (!existingItem) {
    return currentQueue;
  }

  if (
    input.operation === SYNC_OPERATION_TYPES.delete &&
    existingItem.operation === SYNC_OPERATION_TYPES.upsert &&
    !existingItem.remoteId &&
    !remoteId
  ) {
    return queueWithoutDeleteAll.filter((_, index) => index !== existingIndex);
  }

  const nextOperation =
    input.operation === SYNC_OPERATION_TYPES.delete
      ? SYNC_OPERATION_TYPES.delete
      : SYNC_OPERATION_TYPES.upsert;
  const nextQueue = [...queueWithoutDeleteAll];
  nextQueue[existingIndex] = {
    ...existingItem,
    operation: nextOperation,
    remoteId: remoteId || existingItem.remoteId || null,
    updatedAt: timestampIso,
    retryCount: 0,
    lastError: null,
  };

  return sortQueue(nextQueue);
};

export const removeSyncQueueItem = (
  currentQueue: SyncQueueItem[],
  queueItemId: string,
): SyncQueueItem[] => {
  const normalizedQueueItemId = normalizeId(queueItemId);
  if (!normalizedQueueItemId) {
    return currentQueue;
  }
  return currentQueue.filter((queueItem) => queueItem.id !== normalizedQueueItemId);
};

export const updateSyncQueueItem = (
  currentQueue: SyncQueueItem[],
  queueItemId: string,
  patch: Partial<SyncQueueItem>,
): SyncQueueItem[] => {
  const normalizedQueueItemId = normalizeId(queueItemId);
  if (!normalizedQueueItemId) {
    return currentQueue;
  }

  return currentQueue.map((queueItem) =>
    queueItem.id === normalizedQueueItemId
      ? {
          ...queueItem,
          ...patch,
          id: queueItem.id,
          entityType: queueItem.entityType,
          localId: queueItem.localId,
        }
      : queueItem,
  );
};

export const takeSyncQueueBatch = (
  currentQueue: SyncQueueItem[],
  batchSize: number,
): SyncQueueItem[] => {
  if (!Array.isArray(currentQueue) || currentQueue.length === 0) {
    return [];
  }
  const normalizedBatchSize = Number.isFinite(batchSize) ? Math.max(1, Math.floor(batchSize)) : 1;
  return sortQueue(currentQueue).slice(0, normalizedBatchSize);
};
