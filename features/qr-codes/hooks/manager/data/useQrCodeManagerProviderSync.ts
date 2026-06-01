import { useCallback, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { MutableRefObject } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import type { QrCodeManagerCodeOperations } from '@/features/qr-codes/hooks/manager/data/useQrCodeManagerCodeOperations';

type UseQrCodeManagerProviderSyncOptions = {
  activateEntryAnimations: (ids: string[]) => void;
  hasCompletedInitialRemoteLoadRef: MutableRefObject<boolean>;
  isManagerFocusedRef: MutableRefObject<boolean>;
  isRemoteDataMode: boolean;
  mutations: QrCodeManagerRemoteMutations;
  operations: QrCodeManagerCodeOperations;
  queueEntryAnimations: (ids: string[]) => void;
  remote: QrCodeManagerRemoteState;
  savedCodes: SavedCode[];
  selectedFilter: string;
  shouldAnimateCodeInCurrentList: (code: SavedCode) => boolean;
  syncIsRunning: boolean;
  syncLastSuccessAt: string | null;
  syncQueueLength: number;
};

export function useQrCodeManagerProviderSync({
  activateEntryAnimations,
  hasCompletedInitialRemoteLoadRef,
  isManagerFocusedRef,
  isRemoteDataMode,
  mutations,
  operations,
  queueEntryAnimations,
  remote,
  savedCodes,
  selectedFilter,
  shouldAnimateCodeInCurrentList,
  syncIsRunning,
  syncLastSuccessAt,
  syncQueueLength,
}: UseQrCodeManagerProviderSyncOptions) {
  const { bumpRemoteMutationEpoch } = mutations;
  const { codeMatchesFilter, upsertRemoteCode } = operations;
  const {
    hasRemoteDataHydrated,
    remoteCodesRef,
    remoteSearchCodesRef,
    setRemoteCodes,
    setRemoteSearchCodes,
    setRemoteTotalCount,
  } = remote;
  const latestProviderSavedCodesRef = useRef(savedCodes);
  const lastRemoteSyncSuccessAppliedRef = useRef<string | null>(null);
  const providerCodeIdsRef = useRef(new Set(savedCodes.map((code) => code.id)));
  const hasProviderSyncBaselineRef = useRef(false);
  const queuedProviderAddedCodesRef = useRef<SavedCode[]>([]);

  useEffect(() => {
    latestProviderSavedCodesRef.current = savedCodes;
  }, [savedCodes]);

  const applyOptimisticAddedCodes = useCallback(
    (addedCodes: SavedCode[]) => {
      if (addedCodes.length === 0) return;
      const existingIds = new Set(remoteCodesRef.current.map((code) => code.id));
      const visibleCodes = addedCodes.filter(
        (code) => codeMatchesFilter(code, selectedFilter) && !existingIds.has(code.id),
      );
      if (visibleCodes.length === 0) return;
      bumpRemoteMutationEpoch();
      setRemoteCodes((currentCodes) => {
        let nextCodes = currentCodes;
        for (const code of visibleCodes) {
          nextCodes = upsertRemoteCode(nextCodes, code);
        }
        return nextCodes;
      });
      setRemoteTotalCount((count) => count + visibleCodes.length);
    },
    [
      bumpRemoteMutationEpoch,
      codeMatchesFilter,
      remoteCodesRef,
      selectedFilter,
      setRemoteCodes,
      setRemoteTotalCount,
      upsertRemoteCode,
    ],
  );

  useEffect(() => {
    const nextProviderIds = new Set(savedCodes.map((code) => code.id));
    if (!isRemoteDataMode) {
      providerCodeIdsRef.current = nextProviderIds;
      hasProviderSyncBaselineRef.current = false;
      queuedProviderAddedCodesRef.current = [];
      return;
    }
    if (!hasProviderSyncBaselineRef.current) {
      providerCodeIdsRef.current = nextProviderIds;
      if (!hasCompletedInitialRemoteLoadRef.current) return;
      hasProviderSyncBaselineRef.current = true;
      return;
    }
    const addedCodes = savedCodes.filter((code) => !providerCodeIdsRef.current.has(code.id));
    providerCodeIdsRef.current = nextProviderIds;
    if (addedCodes.length === 0) return;
    const animatedIds = addedCodes
      .filter((code) => shouldAnimateCodeInCurrentList(code))
      .map((code) => code.id);
    if (!isManagerFocusedRef.current) {
      const queuedIds = new Set(queuedProviderAddedCodesRef.current.map((code) => code.id));
      const newCodes = addedCodes.filter((code) => !queuedIds.has(code.id));
      queuedProviderAddedCodesRef.current = [...queuedProviderAddedCodesRef.current, ...newCodes];
      queueEntryAnimations(animatedIds);
    } else {
      activateEntryAnimations(animatedIds);
      applyOptimisticAddedCodes(addedCodes);
    }
  }, [
    activateEntryAnimations,
    applyOptimisticAddedCodes,
    hasCompletedInitialRemoteLoadRef,
    isManagerFocusedRef,
    isRemoteDataMode,
    queueEntryAnimations,
    savedCodes,
    shouldAnimateCodeInCurrentList,
  ]);

  useEffect(() => {
    if (!isRemoteDataMode || !hasRemoteDataHydrated) {
      lastRemoteSyncSuccessAppliedRef.current = null;
      return;
    }
    if (syncIsRunning || syncQueueLength > 0) return;
    const syncSuccessAt = String(syncLastSuccessAt || '').trim();
    if (!syncSuccessAt || lastRemoteSyncSuccessAppliedRef.current === syncSuccessAt) return;
    lastRemoteSyncSuccessAppliedRef.current = syncSuccessAt;
    const providerIds = new Set(savedCodes.map((code) => code.id));
    const remoteCodes = remoteCodesRef.current;
    const prunedCodes = remoteCodes.filter((code) => providerIds.has(code.id));
    if (prunedCodes.length !== remoteCodes.length) {
      remoteCodesRef.current = prunedCodes;
      setRemoteCodes(prunedCodes);
      setRemoteTotalCount((count) =>
        Math.max(0, count - (remoteCodes.length - prunedCodes.length)),
      );
    }
    const searchCodes = remoteSearchCodesRef.current;
    const prunedSearchCodes = searchCodes.filter((code) => providerIds.has(code.id));
    if (prunedSearchCodes.length !== searchCodes.length) {
      remoteSearchCodesRef.current = prunedSearchCodes;
      setRemoteSearchCodes(prunedSearchCodes);
    }
  }, [
    hasRemoteDataHydrated,
    isRemoteDataMode,
    remoteCodesRef,
    remoteSearchCodesRef,
    savedCodes,
    setRemoteCodes,
    setRemoteSearchCodes,
    setRemoteTotalCount,
    syncIsRunning,
    syncLastSuccessAt,
    syncQueueLength,
  ]);

  useFocusEffect(
    useCallback(() => {
      if (queuedProviderAddedCodesRef.current.length > 0) {
        applyOptimisticAddedCodes(queuedProviderAddedCodesRef.current);
        queuedProviderAddedCodesRef.current = [];
      }
    }, [applyOptimisticAddedCodes]),
  );

  return { latestProviderSavedCodesRef };
}
