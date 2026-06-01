import { useCallback, useEffect } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import { QR_CODE_MANAGER_DELETE_SUPPRESSION_MS } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

export function useQrCodeManagerRemoteMutations(
  remote: QrCodeManagerRemoteState,
  isRemoteDataMode: boolean,
) {
  const {
    deletedCodeSuppressionsRef,
    inFlightCodePrefetchMetaRef,
    inFlightCodePrefetchRequestKeyRef,
    pendingCodePrefetchCommitRef,
    prefetchedCodePageRef,
    remoteBaseSignature,
    remoteMutationEpochRef,
    remoteSearchQuerySignature,
    setIsWaitingForPrefetchCommit,
  } = remote;
  const resetCodePrefetchState = useCallback(() => {
    prefetchedCodePageRef.current = null;
    inFlightCodePrefetchRequestKeyRef.current = null;
    inFlightCodePrefetchMetaRef.current = null;
    pendingCodePrefetchCommitRef.current = null;
    setIsWaitingForPrefetchCommit(false);
  }, [
    inFlightCodePrefetchMetaRef,
    inFlightCodePrefetchRequestKeyRef,
    pendingCodePrefetchCommitRef,
    prefetchedCodePageRef,
    setIsWaitingForPrefetchCommit,
  ]);

  const bumpRemoteMutationEpoch = useCallback(() => {
    resetCodePrefetchState();
    remoteMutationEpochRef.current += 1;
    return remoteMutationEpochRef.current;
  }, [remoteMutationEpochRef, resetCodePrefetchState]);

  useEffect(() => {
    resetCodePrefetchState();
  }, [isRemoteDataMode, remoteBaseSignature, remoteSearchQuerySignature, resetCodePrefetchState]);

  const suppressDeletedCode = useCallback(
    (codeId: string, ttlMs = QR_CODE_MANAGER_DELETE_SUPPRESSION_MS) => {
      deletedCodeSuppressionsRef.current.set(codeId, Date.now() + ttlMs);
    },
    [deletedCodeSuppressionsRef],
  );

  const clearDeletedCodeSuppression = useCallback(
    (codeId: string) => {
      deletedCodeSuppressionsRef.current.delete(codeId);
    },
    [deletedCodeSuppressionsRef],
  );

  const filterSuppressedCodes = useCallback(
    (items: SavedCode[]) => {
      const now = Date.now();
      for (const [codeId, suppressUntil] of deletedCodeSuppressionsRef.current.entries()) {
        if (suppressUntil <= now) {
          deletedCodeSuppressionsRef.current.delete(codeId);
        }
      }
      if (deletedCodeSuppressionsRef.current.size === 0) {
        return items;
      }
      return items.filter((code) => !deletedCodeSuppressionsRef.current.has(code.id));
    },
    [deletedCodeSuppressionsRef],
  );

  return {
    bumpRemoteMutationEpoch,
    clearDeletedCodeSuppression,
    filterSuppressedCodes,
    resetCodePrefetchState,
    suppressDeletedCode,
  };
}

export type QrCodeManagerRemoteMutations = ReturnType<typeof useQrCodeManagerRemoteMutations>;
