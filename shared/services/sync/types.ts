export const SYNC_ENTITY_TYPES = {
  expense: 'expense',
  savedCode: 'saved_code',
} as const;

export type SyncEntityType = (typeof SYNC_ENTITY_TYPES)[keyof typeof SYNC_ENTITY_TYPES];

export const SYNC_OPERATION_TYPES = {
  upsert: 'upsert',
  delete: 'delete',
  deleteAll: 'delete_all',
} as const;

export type SyncOperationType = (typeof SYNC_OPERATION_TYPES)[keyof typeof SYNC_OPERATION_TYPES];

export const SYNC_BULK_ACTION_TYPES = {
  bulkUpsertSavedCodes: 'bulk_upsert_saved_codes',
  bulkDeleteSavedCodes: 'bulk_delete_saved_codes',
  deleteAllSavedCodes: 'delete_all_saved_codes',
} as const;

export type SyncBulkActionType =
  (typeof SYNC_BULK_ACTION_TYPES)[keyof typeof SYNC_BULK_ACTION_TYPES];

export const SYNC_RECORD_STATUSES = {
  pending: 'pending',
  synced: 'synced',
  error: 'error',
  deleted: 'deleted',
} as const;

export type SyncRecordStatus = (typeof SYNC_RECORD_STATUSES)[keyof typeof SYNC_RECORD_STATUSES];

export type SyncEntityMetadata = {
  localId: string;
  remoteId: string | null;
  status: SyncRecordStatus;
  updatedAt: string;
  lastSyncedAt: string | null;
  deletedAt: string | null;
  retryCount: number;
  lastError: string | null;
};

export type SyncMetadataById = Record<string, SyncEntityMetadata>;

export type SyncQueueItem = {
  id: string;
  entityType: SyncEntityType;
  operation: SyncOperationType;
  localId: string;
  remoteId: string | null;
  createdAt: string;
  updatedAt: string;
  retryCount: number;
  lastError: string | null;
};

export type SyncBlockedReason =
  | 'mode_offline'
  | 'auth_missing'
  | 'network_unavailable'
  | 'not_initialized'
  | null;

export type SyncEligibility = {
  canSync: boolean;
  reason: SyncBlockedReason;
};

export type SyncRuntimeState = {
  isSyncing: boolean;
  pendingCount: number;
  lastRunAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  blockedReason: SyncBlockedReason;
  isNetworkAvailable: boolean;
};
