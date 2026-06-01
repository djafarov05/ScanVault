import type { SyncBulkActionType, SyncQueueItem } from '@/shared/services/sync';

export type ClearAllDataOptions = {
  localOnly?: boolean;
};

export type PendingOcrImportItem = {
  id: string;
  createdAt: string;
  status: 'processing' | 'ready';
  expectedEntityId: string | null;
};

export type SyncTriggerReason =
  | 'startup'
  | 'queue_item_added'
  | 'network_recovered'
  | 'eligibility_regained'
  | 'watchdog';

export type SyncExecutionGroup = {
  actionType: SyncBulkActionType;
  entityType: SyncQueueItem['entityType'];
  operation: SyncQueueItem['operation'];
  items: SyncQueueItem[];
};
