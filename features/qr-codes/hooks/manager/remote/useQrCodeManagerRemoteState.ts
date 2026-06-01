import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { CodePrefetchMode, PrefetchedCodePage } from '@/features/qr-codes/types/QrCodeManager';
import type { QrCodeManagerBackfillState } from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';
import {
  createRemoteBaseSignature,
  createRemoteSearchSignature,
} from '@/features/qr-codes/utils/manager/QrCodeManagerQuery';
import { compareSavedCodesBySort } from '@/features/qr-codes/utils/manager/QrCodeManagerSort';

type UseQrCodeManagerRemoteStateOptions = {
  effectiveSearchQuery: string;
  selectedFilter: string;
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
};

export function useQrCodeManagerRemoteState({
  effectiveSearchQuery,
  selectedFilter,
  sortBy,
  sortOrder,
}: UseQrCodeManagerRemoteStateOptions) {
  const [remoteCodes, setRemoteCodes] = useState<SavedCode[]>([]);
  const [remoteNextOffset, setRemoteNextOffset] = useState<number | null>(0);
  const [remoteHasMore, setRemoteHasMore] = useState(true);
  const [remoteSearchCodes, setRemoteSearchCodes] = useState<SavedCode[]>([]);
  const [remoteSearchHasMore, setRemoteSearchHasMore] = useState(false);
  const [remoteSearchNextOffset, setRemoteSearchNextOffset] = useState<number | null>(null);
  const [remoteBaseDataSignature, setRemoteBaseDataSignature] = useState('');
  const [remoteSearchSignature, setRemoteSearchSignature] = useState('');
  const [remoteTotalCount, setRemoteTotalCount] = useState(0);
  const [hasRemoteDataHydrated, setHasRemoteDataHydrated] = useState(false);
  const [isRemoteInitialLoading, setIsRemoteInitialLoading] = useState(false);
  const [isRemoteLoadingMore, setIsRemoteLoadingMore] = useState(false);
  const [isRemoteSearchLoadingMore, setIsRemoteSearchLoadingMore] = useState(false);
  const [isWaitingForPrefetchCommit, setIsWaitingForPrefetchCommit] = useState(false);
  const [isDeleteBackfillLoading, setIsDeleteBackfillLoading] = useState(false);
  const inFlightCodeRequestsRef = useRef<Set<string>>(new Set());
  const latestCodeBaseSignatureRef = useRef('');
  const latestCodeSearchSignatureRef = useRef('');
  const remoteMutationEpochRef = useRef(0);
  const deletedCodeSuppressionsRef = useRef<Map<string, number>>(new Map());
  const remoteCodesRef = useRef(remoteCodes);
  const remoteSearchCodesRef = useRef(remoteSearchCodes);
  const remoteNextOffsetRef = useRef(remoteNextOffset);
  const remoteSearchNextOffsetRef = useRef(remoteSearchNextOffset);
  const prefetchedCodePageRef = useRef<PrefetchedCodePage | null>(null);
  const inFlightCodePrefetchRequestKeyRef = useRef<string | null>(null);
  const inFlightCodePrefetchMetaRef = useRef<{
    mode: CodePrefetchMode;
    signature: string;
    offset: number;
  } | null>(null);
  const pendingCodePrefetchCommitRef = useRef<{
    mode: CodePrefetchMode;
    signature: string;
    offset: number;
  } | null>(null);
  const blockLoadMoreUntilUserScrollRef = useRef(false);
  const deleteBackfillRequestIdRef = useRef(0);
  const activeDeleteBackfillRef = useRef<QrCodeManagerBackfillState | null>(null);
  const remoteBaseSignature = useMemo(
    () => createRemoteBaseSignature({ sortBy, sortOrder, categoryFilter: selectedFilter }),
    [selectedFilter, sortBy, sortOrder],
  );
  const remoteSearchQuerySignature = useMemo(
    () =>
      createRemoteSearchSignature({
        sortBy,
        sortOrder,
        search: effectiveSearchQuery,
        categoryFilter: selectedFilter,
      }),
    [effectiveSearchQuery, selectedFilter, sortBy, sortOrder],
  );
  const compareCodesBySort = useCallback(
    (first: SavedCode, second: SavedCode) =>
      compareSavedCodesBySort(first, second, sortBy, sortOrder),
    [sortBy, sortOrder],
  );

  useEffect(() => {
    latestCodeBaseSignatureRef.current = remoteBaseSignature;
    latestCodeSearchSignatureRef.current = remoteSearchQuerySignature;
  }, [remoteBaseSignature, remoteSearchQuerySignature]);
  useEffect(() => {
    remoteCodesRef.current = remoteCodes;
    remoteSearchCodesRef.current = remoteSearchCodes;
    remoteNextOffsetRef.current = remoteNextOffset;
    remoteSearchNextOffsetRef.current = remoteSearchNextOffset;
  }, [remoteCodes, remoteNextOffset, remoteSearchCodes, remoteSearchNextOffset]);

  return {
    activeDeleteBackfillRef,
    blockLoadMoreUntilUserScrollRef,
    compareCodesBySort,
    deleteBackfillRequestIdRef,
    deletedCodeSuppressionsRef,
    hasRemoteDataHydrated,
    inFlightCodePrefetchMetaRef,
    inFlightCodePrefetchRequestKeyRef,
    inFlightCodeRequestsRef,
    isDeleteBackfillLoading,
    isRemoteInitialLoading,
    isRemoteLoadingMore,
    isRemoteSearchLoadingMore,
    isWaitingForPrefetchCommit,
    latestCodeBaseSignatureRef,
    latestCodeSearchSignatureRef,
    pendingCodePrefetchCommitRef,
    prefetchedCodePageRef,
    remoteBaseDataSignature,
    remoteBaseSignature,
    remoteCodes,
    remoteCodesRef,
    remoteHasMore,
    remoteMutationEpochRef,
    remoteNextOffset,
    remoteNextOffsetRef,
    remoteSearchCodes,
    remoteSearchCodesRef,
    remoteSearchHasMore,
    remoteSearchNextOffset,
    remoteSearchNextOffsetRef,
    remoteSearchQuerySignature,
    remoteSearchSignature,
    remoteTotalCount,
    setHasRemoteDataHydrated,
    setIsDeleteBackfillLoading,
    setIsRemoteInitialLoading,
    setIsRemoteLoadingMore,
    setIsRemoteSearchLoadingMore,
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
  };
}

export type QrCodeManagerRemoteState = ReturnType<typeof useQrCodeManagerRemoteState>;
