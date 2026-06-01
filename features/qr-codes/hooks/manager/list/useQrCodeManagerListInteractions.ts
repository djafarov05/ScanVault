import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { CodePrefetchMode, PrefetchedCodePage } from '@/features/qr-codes/types/QrCodeManager';
import type { QrCodeManagerBackfillState } from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';
import type { AppMode } from '@/shared/constants/AppMode';
import { LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS } from '@/shared/constants/listMotion';
import { useAbortableOfflineRefresh } from '@/shared/hooks/useAbortableOfflineRefresh';
import { QR_CODE_MANAGER_LOCAL_PAGE_LOAD_DELAY_MS } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

type RemoteCodesPageFetcher = (
  offset: number,
  replace: boolean,
  options?: { silent?: boolean; allowStaleMutationEpoch?: boolean },
) => Promise<void>;

type RemoteSearchPageFetcher = (
  offset: number,
  replace: boolean,
  search: string,
  options?: { silent?: boolean; allowStaleMutationEpoch?: boolean },
) => Promise<void>;

type UseQrCodeManagerListInteractionsOptions = {
  activateEntryAnimations: (codeIds: string[]) => void;
  activeDeleteBackfillRef: MutableRefObject<QrCodeManagerBackfillState | null>;
  appMode: AppMode;
  blockLoadMoreUntilUserScrollRef: MutableRefObject<boolean>;
  bumpRemoteMutationEpoch: () => number;
  consumePrefetchedCodePage: (mode: CodePrefetchMode, signature: string, offset: number) => boolean;
  deleteBackfillRequestIdRef: MutableRefObject<number>;
  effectiveSearchQuery: string;
  fetchRemoteCodeSearchPage: RemoteSearchPageFetcher;
  fetchRemoteCodesPage: RemoteCodesPageFetcher;
  hasBackendSearchForActiveQuery: boolean;
  inFlightCodePrefetchMetaRef: MutableRefObject<{
    mode: CodePrefetchMode;
    signature: string;
    offset: number;
  } | null>;
  isLegacyAndroid: boolean;
  isLoadingMoreLocal: boolean;
  isNetworkAvailable: boolean;
  isRefreshing: boolean;
  isRemoteDataMode: boolean;
  isRemoteInitialLoading: boolean;
  isRemoteLoadingMore: boolean;
  isRemoteSearchLoadingMore: boolean;
  isRemoteSearchMode: boolean;
  isSignedIn: boolean;
  itemsPerPage: number;
  localCurrentPage: number;
  localFilteredAndSortedCodes: SavedCode[];
  localHasMoreItems: boolean;
  pendingCodePrefetchCommitRef: MutableRefObject<{
    mode: CodePrefetchMode;
    signature: string;
    offset: number;
  } | null>;
  prefetchedCodePageRef: MutableRefObject<PrefetchedCodePage | null>;
  remoteBaseSignature: string;
  remoteHasMore: boolean;
  remoteNextOffset: number | null;
  remoteSearchHasMore: boolean;
  remoteSearchNextOffset: number | null;
  remoteSearchQuerySignature: string;
  setIsDeleteBackfillLoading: Dispatch<SetStateAction<boolean>>;
  setIsLoadingMoreLocal: Dispatch<SetStateAction<boolean>>;
  setIsRefreshing: Dispatch<SetStateAction<boolean>>;
  setIsWaitingForPrefetchCommit: Dispatch<SetStateAction<boolean>>;
  setLocalCurrentPage: Dispatch<SetStateAction<number>>;
  setLocalError: Dispatch<SetStateAction<string | null>>;
};

export function useQrCodeManagerListInteractions({
  activateEntryAnimations,
  activeDeleteBackfillRef,
  appMode,
  blockLoadMoreUntilUserScrollRef,
  bumpRemoteMutationEpoch,
  consumePrefetchedCodePage,
  deleteBackfillRequestIdRef,
  effectiveSearchQuery,
  fetchRemoteCodeSearchPage,
  fetchRemoteCodesPage,
  hasBackendSearchForActiveQuery,
  inFlightCodePrefetchMetaRef,
  isLegacyAndroid,
  isLoadingMoreLocal,
  isNetworkAvailable,
  isRefreshing,
  isRemoteDataMode,
  isRemoteInitialLoading,
  isRemoteLoadingMore,
  isRemoteSearchLoadingMore,
  isRemoteSearchMode,
  isSignedIn,
  itemsPerPage,
  localCurrentPage,
  localFilteredAndSortedCodes,
  localHasMoreItems,
  pendingCodePrefetchCommitRef,
  prefetchedCodePageRef,
  remoteBaseSignature,
  remoteHasMore,
  remoteNextOffset,
  remoteSearchHasMore,
  remoteSearchNextOffset,
  remoteSearchQuerySignature,
  setIsDeleteBackfillLoading,
  setIsLoadingMoreLocal,
  setIsRefreshing,
  setIsWaitingForPrefetchCommit,
  setLocalCurrentPage,
  setLocalError,
}: UseQrCodeManagerListInteractionsOptions) {
  const { runRefresh } = useAbortableOfflineRefresh({
    appMode,
    isSignedIn,
    isNetworkAvailable,
    isRefreshing,
    setIsRefreshing,
  });

  const loadMoreItems = useCallback(() => {
    if (!isRemoteDataMode) {
      if (!localHasMoreItems || isLoadingMoreLocal) return;
      const nextItems = localFilteredAndSortedCodes.slice(
        localCurrentPage * itemsPerPage,
        (localCurrentPage + 1) * itemsPerPage,
      );
      if (!isLegacyAndroid) {
        activateEntryAnimations(
          nextItems.slice(0, LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS).map((code) => code.id),
        );
      }
      setIsLoadingMoreLocal(true);
      setTimeout(() => {
        setLocalCurrentPage((page) => page + 1);
        setIsLoadingMoreLocal(false);
      }, QR_CODE_MANAGER_LOCAL_PAGE_LOAD_DELAY_MS);
      return;
    }
    if (blockLoadMoreUntilUserScrollRef.current) return;

    if (isRemoteSearchMode) {
      const prefetchedPage = prefetchedCodePageRef.current;
      if (
        prefetchedPage?.mode === 'search' &&
        prefetchedPage.signature === remoteSearchQuerySignature &&
        consumePrefetchedCodePage('search', remoteSearchQuerySignature, prefetchedPage.offset)
      ) {
        pendingCodePrefetchCommitRef.current = null;
        setIsWaitingForPrefetchCommit(false);
        return;
      }
      if (
        isRemoteSearchLoadingMore ||
        !hasBackendSearchForActiveQuery ||
        !remoteSearchHasMore ||
        remoteSearchNextOffset === null
      ) {
        return;
      }
      if (
        inFlightCodePrefetchMetaRef.current?.mode === 'search' &&
        inFlightCodePrefetchMetaRef.current.signature === remoteSearchQuerySignature &&
        inFlightCodePrefetchMetaRef.current.offset === remoteSearchNextOffset
      ) {
        pendingCodePrefetchCommitRef.current = {
          mode: 'search',
          signature: remoteSearchQuerySignature,
          offset: remoteSearchNextOffset,
        };
        setIsWaitingForPrefetchCommit(true);
        return;
      }
      pendingCodePrefetchCommitRef.current = null;
      setIsWaitingForPrefetchCommit(false);
      void fetchRemoteCodeSearchPage(remoteSearchNextOffset, false, effectiveSearchQuery);
      return;
    }

    const prefetchedPage = prefetchedCodePageRef.current;
    if (
      prefetchedPage?.mode === 'base' &&
      prefetchedPage.signature === remoteBaseSignature &&
      consumePrefetchedCodePage('base', remoteBaseSignature, prefetchedPage.offset)
    ) {
      pendingCodePrefetchCommitRef.current = null;
      setIsWaitingForPrefetchCommit(false);
      return;
    }
    if (
      isRemoteInitialLoading ||
      isRemoteLoadingMore ||
      !remoteHasMore ||
      remoteNextOffset === null
    ) {
      return;
    }
    if (
      inFlightCodePrefetchMetaRef.current?.mode === 'base' &&
      inFlightCodePrefetchMetaRef.current.signature === remoteBaseSignature &&
      inFlightCodePrefetchMetaRef.current.offset === remoteNextOffset
    ) {
      pendingCodePrefetchCommitRef.current = {
        mode: 'base',
        signature: remoteBaseSignature,
        offset: remoteNextOffset,
      };
      setIsWaitingForPrefetchCommit(true);
      return;
    }
    pendingCodePrefetchCommitRef.current = null;
    setIsWaitingForPrefetchCommit(false);
    void fetchRemoteCodesPage(remoteNextOffset, false);
  }, [
    activateEntryAnimations,
    effectiveSearchQuery,
    fetchRemoteCodeSearchPage,
    fetchRemoteCodesPage,
    consumePrefetchedCodePage,
    hasBackendSearchForActiveQuery,
    isLegacyAndroid,
    isLoadingMoreLocal,
    isRemoteDataMode,
    isRemoteInitialLoading,
    isRemoteLoadingMore,
    isRemoteSearchLoadingMore,
    isRemoteSearchMode,
    itemsPerPage,
    localCurrentPage,
    localFilteredAndSortedCodes,
    localHasMoreItems,
    remoteBaseSignature,
    remoteHasMore,
    remoteNextOffset,
    remoteSearchHasMore,
    remoteSearchQuerySignature,
    remoteSearchNextOffset,
  ]);

  const handleRefresh = useCallback(async () => {
    await runRefresh({
      useRemote: isRemoteDataMode,
      beforeRefresh: () => {
        blockLoadMoreUntilUserScrollRef.current = false;
        deleteBackfillRequestIdRef.current += 1;
        activeDeleteBackfillRef.current = null;
        setIsDeleteBackfillLoading(false);
        setLocalError(null);
      },
      remoteRefresh: async () => {
        bumpRemoteMutationEpoch();
        await fetchRemoteCodesPage(0, true);
        if (effectiveSearchQuery.length > 0) {
          await fetchRemoteCodeSearchPage(0, true, effectiveSearchQuery);
        }
      },
      localRefresh: () => {
        setIsLoadingMoreLocal(false);
        setLocalCurrentPage(1);
      },
    });
  }, [
    activeDeleteBackfillRef,
    blockLoadMoreUntilUserScrollRef,
    bumpRemoteMutationEpoch,
    deleteBackfillRequestIdRef,
    effectiveSearchQuery,
    fetchRemoteCodeSearchPage,
    fetchRemoteCodesPage,
    isRemoteDataMode,
    runRefresh,
    setIsDeleteBackfillLoading,
    setIsLoadingMoreLocal,
    setLocalCurrentPage,
    setLocalError,
  ]);

  return {
    handleRefresh,
    loadMoreItems,
  };
}
