import { useCallback } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';
import { fetchSavedCodesPageFromDb } from '@/features/qr-codes/services/SavedCodeService';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import { mergeUniqueSavedCodes } from '@/features/qr-codes/utils/manager/QrCodeManagerCollections';
import { QR_CODE_MANAGER_REMOTE_PAGE_SIZE } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

export type RemoteCodePageFetchOptions = {
  allowStaleMutationEpoch?: boolean;
  silent?: boolean;
};

type UseQrCodeManagerRemotePagesOptions = {
  animateAppendedCodes: (currentCodes: SavedCode[], incomingCodes: SavedCode[]) => void;
  animateListLayout: () => void;
  isRemoteDataMode: boolean;
  mutations: QrCodeManagerRemoteMutations;
  remote: QrCodeManagerRemoteState;
  selectedFilter: string;
  setLocalError: (message: string | null) => void;
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
};

export function useQrCodeManagerRemotePages({
  animateAppendedCodes,
  animateListLayout,
  isRemoteDataMode,
  mutations,
  remote,
  selectedFilter,
  setLocalError,
  sortBy,
  sortOrder,
}: UseQrCodeManagerRemotePagesOptions) {
  const { filterSuppressedCodes } = mutations;
  const {
    activeDeleteBackfillRef,
    inFlightCodeRequestsRef,
    latestCodeBaseSignatureRef,
    latestCodeSearchSignatureRef,
    remoteBaseSignature,
    remoteCodesRef,
    remoteMutationEpochRef,
    remoteSearchCodesRef,
    remoteSearchQuerySignature,
    setHasRemoteDataHydrated,
    setIsDeleteBackfillLoading,
    setIsRemoteInitialLoading,
    setIsRemoteLoadingMore,
    setIsRemoteSearchLoadingMore,
    setRemoteBaseDataSignature,
    setRemoteCodes,
    setRemoteHasMore,
    setRemoteNextOffset,
    setRemoteSearchCodes,
    setRemoteSearchHasMore,
    setRemoteSearchNextOffset,
    setRemoteSearchSignature,
    setRemoteTotalCount,
  } = remote;
  const fetchRemoteCodesPage = useCallback(
    async (offset: number, replace: boolean, options?: RemoteCodePageFetchOptions) => {
      if (!isRemoteDataMode) return;
      const isSilent = options?.silent === true;
      const requestEpoch = remoteMutationEpochRef.current;
      const signature = remoteBaseSignature;
      const deleteBackfillSnapshot = activeDeleteBackfillRef.current;
      const shouldResolveDeleteBackfill =
        replace &&
        offset === 0 &&
        deleteBackfillSnapshot?.mode === 'base' &&
        deleteBackfillSnapshot.signature === signature;
      const requestKey = `base:${signature}:${offset}:${requestEpoch}`;
      if (inFlightCodeRequestsRef.current.has(requestKey)) return;

      inFlightCodeRequestsRef.current.add(requestKey);
      if (!isSilent) {
        if (replace) setIsRemoteInitialLoading(true);
        else setIsRemoteLoadingMore(true);
      }
      try {
        const result = await fetchSavedCodesPageFromDb({
          offset,
          limit: QR_CODE_MANAGER_REMOTE_PAGE_SIZE,
          sortBy,
          sortOrder,
          search: '',
          filters: { category: selectedFilter },
        });
        if (latestCodeBaseSignatureRef.current !== signature) return;
        if (
          options?.allowStaleMutationEpoch !== true &&
          requestEpoch < remoteMutationEpochRef.current
        ) {
          return;
        }
        const filteredItems = filterSuppressedCodes(result.items);
        if (replace) animateListLayout();
        else animateAppendedCodes(remoteCodesRef.current, filteredItems);
        setRemoteCodes((current) => mergeUniqueSavedCodes(current, filteredItems, replace));
        setRemoteBaseDataSignature(signature);
        setRemoteHasMore(result.hasMore);
        setRemoteNextOffset(result.nextOffset);
        setRemoteTotalCount(result.totalCount);
        setLocalError(null);
      } catch (error) {
        if (latestCodeBaseSignatureRef.current !== signature) return;
        setLocalError(error instanceof Error ? error.message : 'Failed to load saved codes');
      } finally {
        inFlightCodeRequestsRef.current.delete(requestKey);
        if (latestCodeBaseSignatureRef.current === signature) {
          if (replace) {
            if (!isSilent) setIsRemoteInitialLoading(false);
            setHasRemoteDataHydrated(true);
          } else if (!isSilent) {
            setIsRemoteLoadingMore(false);
          }
        }
        if (shouldResolveDeleteBackfill) {
          const activeBackfill = activeDeleteBackfillRef.current;
          if (activeBackfill?.requestId === deleteBackfillSnapshot?.requestId) {
            activeDeleteBackfillRef.current = null;
            setIsDeleteBackfillLoading(false);
          }
        }
      }
    },
    [
      animateAppendedCodes,
      animateListLayout,
      activeDeleteBackfillRef,
      filterSuppressedCodes,
      inFlightCodeRequestsRef,
      isRemoteDataMode,
      latestCodeBaseSignatureRef,
      remoteBaseSignature,
      remoteCodesRef,
      remoteMutationEpochRef,
      selectedFilter,
      setHasRemoteDataHydrated,
      setIsDeleteBackfillLoading,
      setIsRemoteInitialLoading,
      setIsRemoteLoadingMore,
      setLocalError,
      setRemoteBaseDataSignature,
      setRemoteCodes,
      setRemoteHasMore,
      setRemoteNextOffset,
      setRemoteTotalCount,
      sortBy,
      sortOrder,
    ],
  );

  const fetchRemoteCodeSearchPage = useCallback(
    async (
      offset: number,
      replace: boolean,
      search: string,
      options?: RemoteCodePageFetchOptions,
    ) => {
      if (!isRemoteDataMode || search.length === 0) return;
      const isSilent = options?.silent === true;
      const requestEpoch = remoteMutationEpochRef.current;
      const signature = remoteSearchQuerySignature;
      const deleteBackfillSnapshot = activeDeleteBackfillRef.current;
      const shouldResolveDeleteBackfill =
        replace &&
        offset === 0 &&
        deleteBackfillSnapshot?.mode === 'search' &&
        deleteBackfillSnapshot.signature === signature;
      const requestKey = `search:${signature}:${offset}:${requestEpoch}`;
      if (inFlightCodeRequestsRef.current.has(requestKey)) return;

      inFlightCodeRequestsRef.current.add(requestKey);
      if (!isSilent) setIsRemoteSearchLoadingMore(true);
      try {
        const result = await fetchSavedCodesPageFromDb({
          offset,
          limit: QR_CODE_MANAGER_REMOTE_PAGE_SIZE,
          sortBy,
          sortOrder,
          search,
          filters: { category: selectedFilter },
        });
        if (latestCodeSearchSignatureRef.current !== signature) return;
        if (
          options?.allowStaleMutationEpoch !== true &&
          requestEpoch < remoteMutationEpochRef.current
        ) {
          return;
        }
        const filteredItems = filterSuppressedCodes(result.items);
        if (replace) animateListLayout();
        else animateAppendedCodes(remoteSearchCodesRef.current, filteredItems);
        setRemoteSearchCodes((current) => mergeUniqueSavedCodes(current, filteredItems, replace));
        setRemoteSearchHasMore(result.hasMore);
        setRemoteSearchNextOffset(result.nextOffset);
        setRemoteSearchSignature(signature);
        setLocalError(null);
      } catch (error) {
        if (latestCodeSearchSignatureRef.current !== signature) return;
        setLocalError(error instanceof Error ? error.message : 'Failed to search saved codes');
      } finally {
        inFlightCodeRequestsRef.current.delete(requestKey);
        if (latestCodeSearchSignatureRef.current === signature && !isSilent) {
          setIsRemoteSearchLoadingMore(false);
        }
        if (shouldResolveDeleteBackfill) {
          const activeBackfill = activeDeleteBackfillRef.current;
          if (activeBackfill?.requestId === deleteBackfillSnapshot?.requestId) {
            activeDeleteBackfillRef.current = null;
            setIsDeleteBackfillLoading(false);
          }
        }
      }
    },
    [
      animateAppendedCodes,
      animateListLayout,
      activeDeleteBackfillRef,
      filterSuppressedCodes,
      inFlightCodeRequestsRef,
      isRemoteDataMode,
      latestCodeSearchSignatureRef,
      remoteMutationEpochRef,
      remoteSearchCodesRef,
      remoteSearchQuerySignature,
      selectedFilter,
      setIsDeleteBackfillLoading,
      setIsRemoteSearchLoadingMore,
      setLocalError,
      setRemoteSearchCodes,
      setRemoteSearchHasMore,
      setRemoteSearchNextOffset,
      setRemoteSearchSignature,
      sortBy,
      sortOrder,
    ],
  );

  return { fetchRemoteCodeSearchPage, fetchRemoteCodesPage };
}

export type QrCodeManagerRemotePages = ReturnType<typeof useQrCodeManagerRemotePages>;
