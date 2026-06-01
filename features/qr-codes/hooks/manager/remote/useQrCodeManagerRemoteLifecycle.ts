import { useCallback, useEffect, useRef } from 'react';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import type { QrCodeManagerRemotePages } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemotePages';

type UseQrCodeManagerRemoteLifecycleOptions = {
  effectiveSearchQuery: string;
  isRemoteDataMode: boolean;
  mutations: QrCodeManagerRemoteMutations;
  pages: QrCodeManagerRemotePages;
  remote: QrCodeManagerRemoteState;
  resetLocalPage: () => void;
  queryChangeToken: string;
};

export function useQrCodeManagerRemoteLifecycle({
  effectiveSearchQuery,
  isRemoteDataMode,
  mutations,
  pages,
  remote,
  resetLocalPage,
  queryChangeToken,
}: UseQrCodeManagerRemoteLifecycleOptions) {
  const hasCompletedInitialRemoteLoadRef = useRef(false);
  const wasRemoteInitialLoadingRef = useRef(false);
  const { bumpRemoteMutationEpoch, resetCodePrefetchState } = mutations;
  const { fetchRemoteCodeSearchPage, fetchRemoteCodesPage } = pages;
  const {
    activeDeleteBackfillRef,
    blockLoadMoreUntilUserScrollRef,
    deleteBackfillRequestIdRef,
    deletedCodeSuppressionsRef,
    isRemoteInitialLoading,
    remoteMutationEpochRef,
    remoteSearchQuerySignature,
    remoteSearchSignature,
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
  const resetRemoteCodes = useCallback(() => {
    if (!isRemoteDataMode) return;
    bumpRemoteMutationEpoch();
    setIsRemoteInitialLoading(true);
    setRemoteCodes([]);
    setRemoteNextOffset(0);
    setRemoteHasMore(true);
    setRemoteSearchCodes([]);
    setRemoteSearchHasMore(false);
    setRemoteSearchNextOffset(null);
    setRemoteBaseDataSignature('');
    setRemoteSearchSignature('');
    setIsRemoteSearchLoadingMore(false);
    deleteBackfillRequestIdRef.current += 1;
    activeDeleteBackfillRef.current = null;
    setIsDeleteBackfillLoading(false);
    setRemoteTotalCount(0);
    setHasRemoteDataHydrated(false);
    blockLoadMoreUntilUserScrollRef.current = false;
    void fetchRemoteCodesPage(0, true);
  }, [
    activeDeleteBackfillRef,
    blockLoadMoreUntilUserScrollRef,
    bumpRemoteMutationEpoch,
    deleteBackfillRequestIdRef,
    fetchRemoteCodesPage,
    isRemoteDataMode,
    setHasRemoteDataHydrated,
    setIsDeleteBackfillLoading,
    setIsRemoteInitialLoading,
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
  ]);

  useEffect(() => {
    if (isRemoteDataMode) {
      if (effectiveSearchQuery.length === 0) resetRemoteCodes();
      return;
    }
    setRemoteCodes([]);
    setRemoteNextOffset(0);
    setRemoteHasMore(true);
    setRemoteSearchCodes([]);
    setRemoteSearchHasMore(false);
    setRemoteSearchNextOffset(null);
    setRemoteBaseDataSignature('');
    setRemoteSearchSignature('');
    setIsRemoteSearchLoadingMore(false);
    setRemoteTotalCount(0);
    setHasRemoteDataHydrated(false);
    setIsRemoteInitialLoading(false);
    setIsRemoteLoadingMore(false);
    deleteBackfillRequestIdRef.current += 1;
    activeDeleteBackfillRef.current = null;
    setIsDeleteBackfillLoading(false);
    remoteMutationEpochRef.current = 0;
    deletedCodeSuppressionsRef.current.clear();
    blockLoadMoreUntilUserScrollRef.current = false;
    resetCodePrefetchState();
  }, [effectiveSearchQuery, isRemoteDataMode, resetCodePrefetchState, resetRemoteCodes]);

  useEffect(() => {
    if (!isRemoteDataMode) resetLocalPage();
  }, [isRemoteDataMode, queryChangeToken, resetLocalPage]);

  useEffect(() => {
    if (!isRemoteDataMode) return;
    if (effectiveSearchQuery.length === 0) {
      setRemoteSearchCodes([]);
      setRemoteSearchHasMore(false);
      setRemoteSearchNextOffset(null);
      setRemoteSearchSignature('');
      setIsRemoteSearchLoadingMore(false);
      return;
    }
    if (isRemoteInitialLoading || remoteSearchSignature === remoteSearchQuerySignature) {
      return;
    }
    void fetchRemoteCodeSearchPage(0, true, effectiveSearchQuery);
  }, [
    effectiveSearchQuery,
    fetchRemoteCodeSearchPage,
    isRemoteDataMode,
    isRemoteInitialLoading,
    remoteSearchQuerySignature,
    remoteSearchSignature,
  ]);

  useEffect(() => {
    if (!isRemoteDataMode) {
      wasRemoteInitialLoadingRef.current = false;
      hasCompletedInitialRemoteLoadRef.current = false;
      return;
    }
    if (isRemoteInitialLoading) {
      wasRemoteInitialLoadingRef.current = true;
    } else if (wasRemoteInitialLoadingRef.current) {
      hasCompletedInitialRemoteLoadRef.current = true;
    }
  }, [isRemoteDataMode, isRemoteInitialLoading]);

  return { hasCompletedInitialRemoteLoadRef };
}
