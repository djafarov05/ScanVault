import { useCallback } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';
import type { CodePrefetchMode } from '@/features/qr-codes/types/QrCodeManager';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import { fetchSavedCodesPageFromDb } from '@/features/qr-codes/services/SavedCodeService';
import { mergeUniqueSavedCodes } from '@/features/qr-codes/utils/manager/QrCodeManagerCollections';
import { QR_CODE_MANAGER_REMOTE_PAGE_SIZE } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

type UseQrCodeManagerRemotePrefetchOptions = {
  animateAppendedCodes: (currentCodes: SavedCode[], incomingCodes: SavedCode[]) => void;
  effectiveSearchQuery: string;
  isRemoteDataMode: boolean;
  mutations: QrCodeManagerRemoteMutations;
  remote: QrCodeManagerRemoteState;
  selectedFilter: string;
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
};

export function useQrCodeManagerRemotePrefetch({
  animateAppendedCodes,
  effectiveSearchQuery,
  isRemoteDataMode,
  mutations,
  remote,
  selectedFilter,
  sortBy,
  sortOrder,
}: UseQrCodeManagerRemotePrefetchOptions) {
  const { filterSuppressedCodes } = mutations;
  const {
    blockLoadMoreUntilUserScrollRef,
    inFlightCodePrefetchMetaRef,
    inFlightCodePrefetchRequestKeyRef,
    inFlightCodeRequestsRef,
    isRemoteInitialLoading,
    isRemoteLoadingMore,
    isRemoteSearchLoadingMore,
    latestCodeBaseSignatureRef,
    latestCodeSearchSignatureRef,
    pendingCodePrefetchCommitRef,
    prefetchedCodePageRef,
    remoteBaseSignature,
    remoteCodesRef,
    remoteHasMore,
    remoteMutationEpochRef,
    remoteNextOffsetRef,
    remoteSearchCodesRef,
    remoteSearchHasMore,
    remoteSearchNextOffsetRef,
    remoteSearchQuerySignature,
    remoteSearchSignature,
    setIsWaitingForPrefetchCommit,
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
  const consumePrefetchedCodePage = useCallback(
    (mode: CodePrefetchMode, signature: string, expectedOffset: number) => {
      const page = prefetchedCodePageRef.current;
      if (
        !page ||
        page.mode !== mode ||
        page.signature !== signature ||
        page.offset !== expectedOffset
      ) {
        return false;
      }
      prefetchedCodePageRef.current = null;
      const filteredItems = filterSuppressedCodes(page.items);
      if (mode === 'base') {
        animateAppendedCodes(remoteCodesRef.current, filteredItems);
        setRemoteCodes((current) => mergeUniqueSavedCodes(current, filteredItems, false));
        setRemoteBaseDataSignature(page.signature);
        setRemoteHasMore(page.hasMore);
        remoteNextOffsetRef.current = page.nextOffset;
        setRemoteNextOffset(page.nextOffset);
        setRemoteTotalCount(page.totalCount);
        return true;
      }
      animateAppendedCodes(remoteSearchCodesRef.current, filteredItems);
      setRemoteSearchCodes((current) => mergeUniqueSavedCodes(current, filteredItems, false));
      setRemoteSearchHasMore(page.hasMore);
      remoteSearchNextOffsetRef.current = page.nextOffset;
      setRemoteSearchNextOffset(page.nextOffset);
      setRemoteSearchSignature(page.signature);
      return true;
    },
    [
      animateAppendedCodes,
      filterSuppressedCodes,
      prefetchedCodePageRef,
      remoteCodesRef,
      remoteNextOffsetRef,
      remoteSearchCodesRef,
      remoteSearchNextOffsetRef,
      setRemoteBaseDataSignature,
      setRemoteCodes,
      setRemoteHasMore,
      setRemoteNextOffset,
      setRemoteSearchCodes,
      setRemoteSearchHasMore,
      setRemoteSearchNextOffset,
      setRemoteSearchSignature,
      setRemoteTotalCount,
    ],
  );

  const prefetchRemoteCodesNextPage = useCallback(() => {
    if (!isRemoteDataMode || blockLoadMoreUntilUserScrollRef.current) return;
    const mode: CodePrefetchMode = effectiveSearchQuery.length > 0 ? 'search' : 'base';
    const isSearchMode = mode === 'search';
    const hasAuthoritativeSearch =
      isSearchMode && remoteSearchSignature === remoteSearchQuerySignature;
    const signature = isSearchMode ? remoteSearchQuerySignature : remoteBaseSignature;
    const nextOffset = isSearchMode
      ? remoteSearchNextOffsetRef.current
      : remoteNextOffsetRef.current;
    const hasMore = isSearchMode ? hasAuthoritativeSearch && remoteSearchHasMore : remoteHasMore;
    if (!hasMore || nextOffset === null) return;
    if (
      (!isSearchMode && (isRemoteInitialLoading || isRemoteLoadingMore)) ||
      (isSearchMode && (!hasAuthoritativeSearch || isRemoteSearchLoadingMore))
    ) {
      return;
    }
    const existingPage = prefetchedCodePageRef.current;
    if (
      existingPage?.mode === mode &&
      existingPage.signature === signature &&
      existingPage.offset === nextOffset
    ) {
      return;
    }
    const requestEpoch = remoteMutationEpochRef.current;
    const requestKey = `prefetch:${mode}:${signature}:${nextOffset}:${requestEpoch}`;
    if (
      inFlightCodePrefetchRequestKeyRef.current === requestKey ||
      inFlightCodeRequestsRef.current.has(requestKey) ||
      inFlightCodePrefetchRequestKeyRef.current !== null
    ) {
      return;
    }
    inFlightCodePrefetchRequestKeyRef.current = requestKey;
    inFlightCodePrefetchMetaRef.current = { mode, signature, offset: nextOffset };
    inFlightCodeRequestsRef.current.add(requestKey);
    const searchQuery = isSearchMode ? effectiveSearchQuery : '';

    void (async () => {
      try {
        const result = await fetchSavedCodesPageFromDb({
          offset: nextOffset,
          limit: QR_CODE_MANAGER_REMOTE_PAGE_SIZE,
          sortBy,
          sortOrder,
          search: searchQuery,
          filters: { category: selectedFilter },
        });
        const latestSignature = isSearchMode
          ? latestCodeSearchSignatureRef.current
          : latestCodeBaseSignatureRef.current;
        if (latestSignature !== signature || requestEpoch < remoteMutationEpochRef.current) {
          return;
        }
        prefetchedCodePageRef.current = {
          mode,
          signature,
          offset: nextOffset,
          items: result.items,
          hasMore: result.hasMore,
          nextOffset: result.nextOffset,
          totalCount: result.totalCount,
          searchQueryText: searchQuery,
          categoryFilter: selectedFilter,
        };
        const pendingCommit = pendingCodePrefetchCommitRef.current;
        if (
          pendingCommit?.mode === mode &&
          pendingCommit.signature === signature &&
          pendingCommit.offset === nextOffset
        ) {
          pendingCodePrefetchCommitRef.current = null;
          consumePrefetchedCodePage(mode, signature, nextOffset);
          setIsWaitingForPrefetchCommit(false);
        }
      } catch {
        const pendingCommit = pendingCodePrefetchCommitRef.current;
        if (
          pendingCommit?.mode === mode &&
          pendingCommit.signature === signature &&
          pendingCommit.offset === nextOffset
        ) {
          pendingCodePrefetchCommitRef.current = null;
          setIsWaitingForPrefetchCommit(false);
        }
      } finally {
        inFlightCodeRequestsRef.current.delete(requestKey);
        if (inFlightCodePrefetchRequestKeyRef.current === requestKey) {
          inFlightCodePrefetchRequestKeyRef.current = null;
        }
        const pendingRequest = inFlightCodePrefetchMetaRef.current;
        if (
          pendingRequest?.mode === mode &&
          pendingRequest.signature === signature &&
          pendingRequest.offset === nextOffset
        ) {
          inFlightCodePrefetchMetaRef.current = null;
        }
      }
    })();
  }, [
    consumePrefetchedCodePage,
    effectiveSearchQuery,
    blockLoadMoreUntilUserScrollRef,
    inFlightCodePrefetchMetaRef,
    inFlightCodePrefetchRequestKeyRef,
    inFlightCodeRequestsRef,
    isRemoteInitialLoading,
    isRemoteLoadingMore,
    isRemoteSearchLoadingMore,
    isRemoteDataMode,
    latestCodeBaseSignatureRef,
    latestCodeSearchSignatureRef,
    pendingCodePrefetchCommitRef,
    prefetchedCodePageRef,
    remoteBaseSignature,
    remoteHasMore,
    remoteMutationEpochRef,
    remoteNextOffsetRef,
    remoteSearchHasMore,
    remoteSearchNextOffsetRef,
    remoteSearchQuerySignature,
    remoteSearchSignature,
    selectedFilter,
    setIsWaitingForPrefetchCommit,
    sortBy,
    sortOrder,
  ]);

  return { consumePrefetchedCodePage, prefetchRemoteCodesNextPage };
}
