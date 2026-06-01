import { useEffect, useMemo } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';
import { getQrCodeCategoryLabel } from '@/features/qr-codes/utils/format/QrCodeCategories';
import {
  matchesQrCodeFilter,
  matchesQrCodeSearch,
} from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';
import { QR_CODE_MANAGER_PENDING_IMPORT_TIMEOUT_MS } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';

type PendingCodeImport = {
  createdAt: string;
  expectedEntityId: string | null;
  id: string;
  status: 'processing' | 'ready';
};

type UseQrCodeManagerListModelOptions = {
  animatedEntryIds: string[];
  compareCodesBySort: (a: SavedCode, b: SavedCode) => number;
  currentLanguage: string;
  deletingCodeIds: string[];
  effectiveSearchQuery: string;
  excludeFinalizedDeletingCodes: (items: SavedCode[]) => SavedCode[];
  hasRemoteDataHydrated: boolean;
  isDeleteBackfillLoading: boolean;
  isLoadingMoreLocal: boolean;
  isRefreshing: boolean;
  isRemoteDataMode: boolean;
  isRemoteInitialLoading: boolean;
  isRemoteLoadingMore: boolean;
  isRemoteSearchLoadingMore: boolean;
  isWaitingForPrefetchCommit: boolean;
  itemsPerPage: number;
  localCurrentPage: number;
  localError: string | null;
  pendingOcrCodeImports: PendingCodeImport[];
  preparedEntryIds: string[];
  remoteBaseDataSignature: string;
  remoteBaseSignature: string;
  remoteCodes: SavedCode[];
  remoteHasMore: boolean;
  remoteSearchCodes: SavedCode[];
  remoteSearchQuerySignature: string;
  remoteSearchSignature: string;
  remoteTotalCount: number;
  resolvePendingOcrCodeImport: (importId: string) => void;
  savedCodes: SavedCode[];
  searchQuery: string;
  selectedFilter: string;
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
  t: (key: string) => string;
};

export function useQrCodeManagerListModel({
  animatedEntryIds,
  compareCodesBySort,
  currentLanguage,
  deletingCodeIds,
  effectiveSearchQuery,
  excludeFinalizedDeletingCodes,
  hasRemoteDataHydrated,
  isDeleteBackfillLoading,
  isLoadingMoreLocal,
  isRefreshing,
  isRemoteDataMode,
  isRemoteInitialLoading,
  isRemoteLoadingMore,
  isRemoteSearchLoadingMore,
  isWaitingForPrefetchCommit,
  itemsPerPage,
  localCurrentPage,
  localError,
  pendingOcrCodeImports,
  preparedEntryIds,
  remoteBaseDataSignature,
  remoteBaseSignature,
  remoteCodes,
  remoteHasMore,
  remoteSearchCodes,
  remoteSearchQuerySignature,
  remoteSearchSignature,
  remoteTotalCount,
  resolvePendingOcrCodeImport,
  savedCodes,
  searchQuery,
  selectedFilter,
  sortBy,
  sortOrder,
  t,
}: UseQrCodeManagerListModelOptions) {
  const localFilteredAndSortedCodes = useMemo(() => {
    const filtered = savedCodes
      .filter((code) => matchesQrCodeFilter(code, selectedFilter))
      .filter(
        (code) =>
          effectiveSearchQuery.length === 0 ||
          matchesQrCodeSearch(code, effectiveSearchQuery, (category) =>
            getQrCodeCategoryLabel(category, t),
          ),
      );
    return [...filtered].sort(compareCodesBySort);
  }, [compareCodesBySort, effectiveSearchQuery, savedCodes, selectedFilter, t]);
  const localPaginatedCodes = useMemo(
    () => localFilteredAndSortedCodes.slice(0, localCurrentPage * itemsPerPage),
    [itemsPerPage, localCurrentPage, localFilteredAndSortedCodes],
  );
  const sortedRemoteCodes = useMemo(
    () => (remoteCodes.length <= 1 ? remoteCodes : [...remoteCodes].sort(compareCodesBySort)),
    [compareCodesBySort, remoteCodes],
  );
  const sortedRemoteSearchCodes = useMemo(
    () =>
      remoteSearchCodes.length <= 1
        ? remoteSearchCodes
        : [...remoteSearchCodes].sort(compareCodesBySort),
    [compareCodesBySort, remoteSearchCodes],
  );
  const isRemoteSearchMode = isRemoteDataMode && effectiveSearchQuery.length > 0;
  const activeRemoteQueryKey = isRemoteSearchMode
    ? `search:${remoteSearchQuerySignature}`
    : `base:${remoteBaseSignature}`;
  const remoteBaseDataQueryKey =
    remoteBaseDataSignature.length > 0 ? `base:${remoteBaseDataSignature}` : '';
  const remoteSearchDataQueryKey =
    remoteSearchSignature.length > 0 ? `search:${remoteSearchSignature}` : '';
  const activeListQueryKey = isRemoteDataMode
    ? activeRemoteQueryKey
    : `local:${selectedFilter}:${sortBy}:${sortOrder}:${effectiveSearchQuery}`;
  const hasExactBaseDataForActiveQuery =
    !isRemoteSearchMode && activeRemoteQueryKey === remoteBaseDataQueryKey;
  const hasExactSearchDataForActiveQuery =
    isRemoteSearchMode && activeRemoteQueryKey === remoteSearchDataQueryKey;
  const hasBackendSearchForActiveQuery = hasExactSearchDataForActiveQuery;
  const optimisticRemoteDisplayedCodes = isRemoteDataMode
    ? excludeFinalizedDeletingCodes(localFilteredAndSortedCodes)
    : [];
  const remoteDisplayedCodes = hasExactSearchDataForActiveQuery
    ? excludeFinalizedDeletingCodes(sortedRemoteSearchCodes)
    : hasExactBaseDataForActiveQuery
      ? excludeFinalizedDeletingCodes(sortedRemoteCodes)
      : [];
  const displayedCodesForRender = isRemoteDataMode ? remoteDisplayedCodes : localPaginatedCodes;
  const isInitialListLoading =
    isRemoteDataMode &&
    !isRemoteSearchMode &&
    displayedCodesForRender.length === 0 &&
    !localError &&
    (isRemoteInitialLoading || !hasExactBaseDataForActiveQuery);
  const isSearchAwaitingBackend =
    isRemoteDataMode &&
    isRemoteSearchMode &&
    displayedCodesForRender.length === 0 &&
    !localError &&
    !hasExactSearchDataForActiveQuery &&
    (remoteHasMore || isRemoteSearchLoadingMore || remoteSearchDataQueryKey.length > 0);
  const isLoadingMore = isRemoteDataMode
    ? isRemoteSearchMode
      ? hasBackendSearchForActiveQuery && (isRemoteSearchLoadingMore || isWaitingForPrefetchCommit)
      : isRemoteLoadingMore || isWaitingForPrefetchCommit
    : isLoadingMoreLocal;
  const visibleCodeIdsForPending = useMemo(
    () => new Set(displayedCodesForRender.map((code) => code.id)),
    [displayedCodesForRender],
  );
  const providerCodeIdsForPending = useMemo(
    () => new Set(savedCodes.map((code) => code.id)),
    [savedCodes],
  );
  const pendingCodeSkeletonItems = useMemo(
    () =>
      pendingOcrCodeImports.filter((pendingItem) => {
        const expectedCodeId = String(pendingItem.expectedEntityId || '').trim();
        return (
          pendingItem.status !== 'ready' ||
          expectedCodeId.length === 0 ||
          (!visibleCodeIdsForPending.has(expectedCodeId) &&
            !providerCodeIdsForPending.has(expectedCodeId))
        );
      }),
    [pendingOcrCodeImports, providerCodeIdsForPending, visibleCodeIdsForPending],
  );

  useEffect(() => {
    const now = Date.now();
    for (const pendingItem of pendingOcrCodeImports) {
      if (pendingItem.status !== 'ready') continue;
      const expectedCodeId = String(pendingItem.expectedEntityId || '').trim();
      const isTimedOut =
        now - new Date(pendingItem.createdAt).getTime() > QR_CODE_MANAGER_PENDING_IMPORT_TIMEOUT_MS;
      if (
        isTimedOut ||
        expectedCodeId.length === 0 ||
        visibleCodeIdsForPending.has(expectedCodeId) ||
        providerCodeIdsForPending.has(expectedCodeId)
      ) {
        resolvePendingOcrCodeImport(pendingItem.id);
      }
    }
  }, [
    pendingOcrCodeImports,
    providerCodeIdsForPending,
    resolvePendingOcrCodeImport,
    visibleCodeIdsForPending,
  ]);

  const isDeleteBackfillAwaiting =
    isRemoteDataMode && isDeleteBackfillLoading && displayedCodesForRender.length === 0;
  const isBlockingListLoader =
    isInitialListLoading || isDeleteBackfillAwaiting || isSearchAwaitingBackend;
  const isRefreshingEmptyList =
    isRefreshing &&
    displayedCodesForRender.length === 0 &&
    effectiveSearchQuery.length === 0 &&
    selectedFilter === 'all';
  const shouldShowFilterControls = isRemoteDataMode
    ? !isRefreshingEmptyList &&
      (remoteTotalCount > 0 ||
        (!hasRemoteDataHydrated && optimisticRemoteDisplayedCodes.length > 0) ||
        selectedFilter !== 'all' ||
        searchQuery.length > 0 ||
        isInitialListLoading)
    : !isRefreshingEmptyList && savedCodes.length > 0;
  const shouldShowHeaderActions = isRemoteDataMode
    ? remoteTotalCount > 0 || (!hasRemoteDataHydrated && optimisticRemoteDisplayedCodes.length > 0)
    : savedCodes.length > 0;
  const listExtraData = `${activeListQueryKey}|lang:${currentLanguage}|prepared:${preparedEntryIds.length}|animated:${animatedEntryIds.length}|deleting:${deletingCodeIds.length}|loading:${isBlockingListLoader ? 1 : 0}`;

  return {
    activeSearchQuery: effectiveSearchQuery,
    displayedCodesForRender,
    hasBackendSearchForActiveQuery,
    hasPendingCodeSkeletons: pendingCodeSkeletonItems.length > 0,
    isBlockingListLoader,
    isDeleteBackfillAwaiting,
    isInitialListLoading,
    isLoadingMore,
    isRemoteSearchMode,
    isSearchAwaitingBackend,
    listExtraData,
    localFilteredAndSortedCodes,
    localHasMoreItems: localCurrentPage * itemsPerPage < localFilteredAndSortedCodes.length,
    pendingCodeSkeletonItems,
    shouldShowFilterControls,
    shouldShowHeaderActions,
  };
}
