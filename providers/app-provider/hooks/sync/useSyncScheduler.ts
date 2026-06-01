import { useCallback } from 'react';
import type { MutableRefObject } from 'react';

import { SYNC_EVENT_DEBOUNCE_MS } from '../../constants';
import type { SyncTriggerReason } from '../../types';

type UseSyncSchedulerOptions = {
  isInitialized: boolean;
  isMountedRef: MutableRefObject<boolean>;
  runBackgroundSyncRef: MutableRefObject<((reason: SyncTriggerReason) => Promise<void>) | null>;
  scheduledSyncReasonRef: MutableRefObject<string | null>;
  scheduledSyncTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
};

export const useSyncScheduler = ({
  isInitialized,
  isMountedRef,
  runBackgroundSyncRef,
  scheduledSyncReasonRef,
  scheduledSyncTimerRef,
}: UseSyncSchedulerOptions) =>
  useCallback(
    (reason: SyncTriggerReason, debounceMs = SYNC_EVENT_DEBOUNCE_MS) => {
      if (!isMountedRef.current || !isInitialized) return;
      if (scheduledSyncTimerRef.current) clearTimeout(scheduledSyncTimerRef.current);
      const normalizedDebounceMs = Number.isFinite(debounceMs)
        ? Math.max(0, Math.floor(debounceMs))
        : SYNC_EVENT_DEBOUNCE_MS;

      scheduledSyncReasonRef.current = reason;
      scheduledSyncTimerRef.current = setTimeout(() => {
        scheduledSyncTimerRef.current = null;
        const scheduledReason = (scheduledSyncReasonRef.current || reason) as SyncTriggerReason;
        scheduledSyncReasonRef.current = null;
        void runBackgroundSyncRef.current?.(scheduledReason);
      }, normalizedDebounceMs);
    },
    [
      isInitialized,
      isMountedRef,
      runBackgroundSyncRef,
      scheduledSyncReasonRef,
      scheduledSyncTimerRef,
    ],
  );
