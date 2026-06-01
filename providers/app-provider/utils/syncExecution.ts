import {
  SYNC_BULK_ACTION_TYPES,
  SYNC_ENTITY_TYPES,
  SYNC_OPERATION_TYPES,
  type SyncBulkActionType,
  type SyncQueueItem,
} from '@/shared/services/sync';

import type { SyncExecutionGroup } from '../types';

const SYNC_BULK_ACTION_BY_ENTITY_OPERATION: Record<string, SyncBulkActionType> = {
  [`${SYNC_ENTITY_TYPES.savedCode}:${SYNC_OPERATION_TYPES.upsert}`]:
    SYNC_BULK_ACTION_TYPES.bulkUpsertSavedCodes,
  [`${SYNC_ENTITY_TYPES.savedCode}:${SYNC_OPERATION_TYPES.delete}`]:
    SYNC_BULK_ACTION_TYPES.bulkDeleteSavedCodes,
  [`${SYNC_ENTITY_TYPES.savedCode}:${SYNC_OPERATION_TYPES.deleteAll}`]:
    SYNC_BULK_ACTION_TYPES.deleteAllSavedCodes,
};

export const getSyncBulkActionType = (
  entityType: SyncQueueItem['entityType'],
  operation: SyncQueueItem['operation'],
): SyncBulkActionType => {
  return SYNC_BULK_ACTION_BY_ENTITY_OPERATION[`${entityType}:${operation}`];
};

export const buildSyncExecutionGroups = (queueBatch: SyncQueueItem[]): SyncExecutionGroup[] => {
  const sortedBatch = [...queueBatch].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const groups: SyncExecutionGroup[] = [];
  for (const queueItem of sortedBatch) {
    const actionType = getSyncBulkActionType(queueItem.entityType, queueItem.operation);
    if (!actionType) continue;
    const previousGroup = groups[groups.length - 1];

    if (
      previousGroup &&
      previousGroup.actionType === actionType &&
      previousGroup.entityType === queueItem.entityType &&
      previousGroup.operation === queueItem.operation
    ) {
      previousGroup.items.push(queueItem);
      continue;
    }

    groups.push({
      actionType,
      entityType: queueItem.entityType,
      operation: queueItem.operation,
      items: [queueItem],
    });
  }

  return groups;
};
