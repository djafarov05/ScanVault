import { useCallback, useRef } from 'react';
import { LIST_DELETE_REFILL_LOW_WATERMARK } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import { useQrCodeManagerDeleteAnimation } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeleteAnimation';
import type {
  QrCodeManagerDeleteFlowParams,
  QrCodeManagerDeleteFlowResult,
} from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';

export function useQrCodeManagerDeleteFlow(
  params: QrCodeManagerDeleteFlowParams,
): QrCodeManagerDeleteFlowResult {
  // Always-fresh ref so performDeleteCode can be stable ([] deps).
  // Unstable deps (remoteCodes, remoteHasMore, effectiveSearchQuery, etc.) are
  // read from this ref at call time instead of via closure, preventing the callback
  // from recreating on every state change and interrupting running delete animations.
  const latestRef = useRef(params);
  latestRef.current = params;

  const performDeleteCode = useCallback((codeId: string) => {
    const p = latestRef.current;
    const {
      activeDeleteBackfillRef,
      blockLoadMoreUntilUserScrollRef,
      bumpRemoteMutationEpoch,
      clearDeletedCodeSuppression,
      codeMatchesFilter,
      codeMatchesSearch,
      deleteBackfillRequestIdRef,
      deleteSavedCode,
      effectiveSearchQuery,
      fetchRemoteCodeSearchPage,
      fetchRemoteCodesPage,
      isRemoteDataMode,
      latestProviderSavedCodesRef,
      remoteBaseSignature,
      remoteCodesRef,
      remoteHasMore,
      remoteNextOffset,
      remoteSearchCodesRef,
      remoteSearchHasMore,
      remoteSearchNextOffset,
      remoteSearchQuerySignature,
      remoteSearchSignature,
      selectedFilter,
      setIsDeleteBackfillLoading,
      setRemoteCodes,
      setRemoteSearchCodes,
      setRemoteTotalCount,
      suppressDeletedCode,
      upsertRemoteCode,
    } = p;

    let shouldRunBaseBackfill = false;
    let shouldRunSearchBackfill = false;
    let pendingBackfillRequestId: number | null = null;
    let didKickoffImmediateBackfill = false;

    if (isRemoteDataMode) {
      bumpRemoteMutationEpoch();
      blockLoadMoreUntilUserScrollRef.current = true;
      suppressDeletedCode(codeId);

      const nextRemoteCodes = remoteCodesRef.current.filter((code) => code.id !== codeId);
      const nextRemoteSearchCodes =
        remoteSearchCodesRef.current.length > 0
          ? remoteSearchCodesRef.current.filter((code) => code.id !== codeId)
          : remoteSearchCodesRef.current;
      const codeToDelete =
        remoteCodesRef.current.find((code) => code.id === codeId) ??
        remoteSearchCodesRef.current.find((code) => code.id === codeId);

      const hasAuthoritativeSearch =
        effectiveSearchQuery.length > 0 && remoteSearchSignature === remoteSearchQuerySignature;
      const activeBackfill = activeDeleteBackfillRef.current;

      shouldRunSearchBackfill =
        hasAuthoritativeSearch &&
        nextRemoteSearchCodes.length <= LIST_DELETE_REFILL_LOW_WATERMARK &&
        remoteSearchHasMore &&
        remoteSearchNextOffset !== null &&
        !(
          activeBackfill?.mode === 'search' &&
          activeBackfill.signature === remoteSearchQuerySignature
        );

      shouldRunBaseBackfill =
        effectiveSearchQuery.length === 0 &&
        nextRemoteCodes.length <= LIST_DELETE_REFILL_LOW_WATERMARK &&
        remoteHasMore &&
        remoteNextOffset !== null &&
        !(activeBackfill?.mode === 'base' && activeBackfill.signature === remoteBaseSignature);

      if (shouldRunSearchBackfill || shouldRunBaseBackfill) {
        pendingBackfillRequestId = deleteBackfillRequestIdRef.current + 1;
        deleteBackfillRequestIdRef.current = pendingBackfillRequestId;
        setIsDeleteBackfillLoading(true);
        activeDeleteBackfillRef.current = {
          requestId: pendingBackfillRequestId,
          mode: shouldRunSearchBackfill ? 'search' : 'base',
          signature: shouldRunSearchBackfill ? remoteSearchQuerySignature : remoteBaseSignature,
        };
      }

      setRemoteCodes(nextRemoteCodes);
      if (remoteSearchCodesRef.current.length > 0) setRemoteSearchCodes(nextRemoteSearchCodes);
      if (codeToDelete) setRemoteTotalCount((value) => Math.max(0, value - 1));

      if (shouldRunSearchBackfill) {
        didKickoffImmediateBackfill = true;
        void fetchRemoteCodeSearchPage(0, true, effectiveSearchQuery, {
          silent: true,
          allowStaleMutationEpoch: true,
        });
      } else if (shouldRunBaseBackfill) {
        didKickoffImmediateBackfill = true;
        void fetchRemoteCodesPage(0, true, { silent: true, allowStaleMutationEpoch: true });
      }
    }

    void deleteSavedCode(codeId).finally(() => {
      if (!isRemoteDataMode) return;

      const restoredCode = latestProviderSavedCodesRef.current.find((code) => code.id === codeId);
      if (restoredCode) {
        // Delete was rolled back by the sync layer — restore the code visually.
        deleteBackfillRequestIdRef.current += 1;
        activeDeleteBackfillRef.current = null;
        setIsDeleteBackfillLoading(false);
        clearDeletedCodeSuppression(codeId);
        setRemoteCodes((current) => upsertRemoteCode(current, restoredCode));
        setRemoteTotalCount((value) => value + 1);
        if (
          effectiveSearchQuery.length > 0 &&
          codeMatchesFilter(restoredCode, selectedFilter) &&
          codeMatchesSearch(restoredCode, effectiveSearchQuery)
        ) {
          setRemoteSearchCodes((current) => upsertRemoteCode(current, restoredCode));
        }
        // deletingCodeIds cleanup happens in useQrCodeManagerDeleteCleanup when
        // savedCodes re-gains the code on the next sync.
        return;
      }

      if (shouldRunSearchBackfill || shouldRunBaseBackfill) {
        blockLoadMoreUntilUserScrollRef.current = false;
        if (!didKickoffImmediateBackfill && pendingBackfillRequestId == null) {
          deleteBackfillRequestIdRef.current += 1;
          activeDeleteBackfillRef.current = {
            requestId: deleteBackfillRequestIdRef.current,
            mode: shouldRunSearchBackfill ? 'search' : 'base',
            signature: shouldRunSearchBackfill ? remoteSearchQuerySignature : remoteBaseSignature,
          };
          setIsDeleteBackfillLoading(true);
          if (shouldRunSearchBackfill) {
            void fetchRemoteCodeSearchPage(0, true, effectiveSearchQuery, {
              silent: true,
              allowStaleMutationEpoch: true,
            });
          } else {
            void fetchRemoteCodesPage(0, true, { silent: true, allowStaleMutationEpoch: true });
          }
        }
      } else {
        deleteBackfillRequestIdRef.current += 1;
        activeDeleteBackfillRef.current = null;
        setIsDeleteBackfillLoading(false);
      }
      // NOTE: deletingCodeIds / finalizedDeletingCodeIds are NOT cleaned up here.
      // useQrCodeManagerDeleteCleanup fires when savedCodes/remoteCodes drops this id,
      // which is the correct moment. Cleaning up here via stale latestProviderSavedCodesRef
      // caused isDeleting → false before the item unmounted, making items re-appear.
    });
  }, []);

  return useQrCodeManagerDeleteAnimation({
    deletingCodeIds: params.deletingCodeIds,
    isRemoteDataMode: params.isRemoteDataMode,
    performDeleteCode,
    queuedEntryAnimationIdsRef: params.queuedEntryAnimationIdsRef,
    remoteCodes: params.remoteCodes,
    remoteSearchCodes: params.remoteSearchCodes,
    savedCodes: params.savedCodes,
    setAnimatedEntryIds: params.setAnimatedEntryIds,
    setDeletingCodeIds: params.setDeletingCodeIds,
    setFinalizedDeletingCodeIds: params.setFinalizedDeletingCodeIds,
    setPreparedEntryIds: params.setPreparedEntryIds,
  });
}
