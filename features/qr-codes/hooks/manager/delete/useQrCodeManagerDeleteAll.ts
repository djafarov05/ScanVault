import { useCallback, useState } from 'react';
import type { MutableRefObject } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import { QR_CODE_MANAGER_DELETE_ALL_SUPPRESSION_MS } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

type UseQrCodeManagerDeleteAllOptions = {
  clearSavedCodes: () => Promise<void>;
  compareCodes: (first: SavedCode, second: SavedCode) => number;
  displayedCodes: SavedCode[];
  isRemoteDataMode: boolean;
  latestProviderSavedCodesRef: MutableRefObject<SavedCode[]>;
  mutations: QrCodeManagerRemoteMutations;
  remote: QrCodeManagerRemoteState;
  resetToolbar: () => void;
  savedCodes: SavedCode[];
};

export function useQrCodeManagerDeleteAll({
  clearSavedCodes,
  compareCodes,
  displayedCodes,
  isRemoteDataMode,
  latestProviderSavedCodesRef,
  mutations,
  remote,
  resetToolbar,
  savedCodes,
}: UseQrCodeManagerDeleteAllOptions) {
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  const performClearCodes = useCallback(() => {
    resetToolbar();
    if (isRemoteDataMode) {
      mutations.bumpRemoteMutationEpoch();
      remote.deleteBackfillRequestIdRef.current += 1;
      remote.activeDeleteBackfillRef.current = null;
      remote.setIsDeleteBackfillLoading(false);
      for (const code of remote.remoteCodesRef.current) {
        mutations.suppressDeletedCode(code.id, QR_CODE_MANAGER_DELETE_ALL_SUPPRESSION_MS);
      }
      remote.setRemoteCodes([]);
      remote.setRemoteNextOffset(null);
      remote.setRemoteHasMore(false);
      remote.setRemoteSearchCodes([]);
      remote.setRemoteSearchHasMore(false);
      remote.setRemoteSearchNextOffset(null);
      remote.setRemoteBaseDataSignature(remote.remoteBaseSignature);
      remote.setRemoteSearchSignature('');
      remote.setIsRemoteSearchLoadingMore(false);
      remote.setRemoteTotalCount(0);
      remote.setHasRemoteDataHydrated(true);
      remote.setIsRemoteInitialLoading(false);
      remote.setIsRemoteLoadingMore(false);
      remote.blockLoadMoreUntilUserScrollRef.current = false;
    }
    void clearSavedCodes().finally(() => {
      if (!isRemoteDataMode || latestProviderSavedCodesRef.current.length === 0) return;
      remote.deletedCodeSuppressionsRef.current.clear();
      remote.setRemoteCodes([...latestProviderSavedCodesRef.current].sort(compareCodes));
      remote.setRemoteTotalCount(latestProviderSavedCodesRef.current.length);
    });
  }, [
    clearSavedCodes,
    compareCodes,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    mutations,
    remote,
    resetToolbar,
  ]);
  const handleDeleteAllCodes = useCallback(() => {
    if ((isRemoteDataMode ? displayedCodes.length : savedCodes.length) === 0) return;
    setShowDeleteAllModal(true);
  }, [displayedCodes.length, isRemoteDataMode, savedCodes.length]);
  const confirmDeleteAllCodes = useCallback(() => {
    setShowDeleteAllModal(false);
    performClearCodes();
  }, [performClearCodes]);

  return {
    confirmDeleteAllCodes,
    handleDeleteAllCodes,
    setShowDeleteAllModal,
    showDeleteAllModal,
  };
}
