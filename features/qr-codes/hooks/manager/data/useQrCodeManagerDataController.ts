import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useApp } from '@/providers/app-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { APP_MODES } from '@/shared/constants/AppMode';
import { isAndroid } from '@/shared/utils/Platform';
import { QR_CODE_MANAGER_LOCAL_PAGE_SIZE } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import { useQrCodeManagerActions } from '@/features/qr-codes/hooks/manager/ui/useQrCodeManagerActions';
import { useQrCodeManagerCodeOperations } from '@/features/qr-codes/hooks/manager/data/useQrCodeManagerCodeOperations';
import { useQrCodeManagerDeletingState } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeletingState';
import { useQrCodeManagerEditModal } from '@/features/qr-codes/hooks/manager/edit/useQrCodeManagerEditModal';
import { useQrCodeManagerEntryAnimations } from '@/features/qr-codes/hooks/manager/animation/useQrCodeManagerEntryAnimations';
import { useQrCodeManagerImportActions } from '@/features/qr-codes/hooks/manager/import/useQrCodeManagerImportActions';
import { useQrCodeManagerLayoutAnimation } from '@/features/qr-codes/hooks/manager/animation/useQrCodeManagerLayoutAnimation';
import { useQrCodeManagerListEffects } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerListEffects';
import { useQrCodeManagerListInteractions } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerListInteractions';
import { useQrCodeManagerListModel } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerListModel';
import { useQrCodeManagerListReveal } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerListReveal';
import { useQrCodeManagerPageAppendAnimation } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerPageAppendAnimation';
import { useQrCodeManagerProviderSync } from '@/features/qr-codes/hooks/manager/data/useQrCodeManagerProviderSync';
import { useQrCodeManagerRemoteLifecycle } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteLifecycle';
import { useQrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import { useQrCodeManagerRemotePages } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemotePages';
import { useQrCodeManagerRemotePrefetch } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemotePrefetch';
import { useQrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import { useQrCodeManagerScrollInteractions } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerScrollInteractions';
import { useQrCodeManagerToolbarState } from '@/features/qr-codes/hooks/manager/ui/useQrCodeManagerToolbarState';

type UseQrCodeManagerDataControllerOptions = {
  closeActiveSwipeable: () => void;
};

export function useQrCodeManagerDataController({
  closeActiveSwipeable,
}: UseQrCodeManagerDataControllerOptions) {
  const { animateCodeIds, animationToken } = useLocalSearchParams<{
    animateCodeIds?: string;
    animationToken?: string;
  }>();
  const app = useApp();
  const { t, currentLanguage } = useI18n();
  const [localError, setLocalError] = useState<string | null>(null);
  const [isLoadingMoreLocal, setIsLoadingMoreLocal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isRemoteDataMode =
    app.appMode === APP_MODES.online && app.isSignedIn && app.isNetworkAvailable;
  const edit = useQrCodeManagerEditModal();
  const toolbar = useQrCodeManagerToolbarState({ closeActiveSwipeable, isRemoteDataMode });
  const imports = useQrCodeManagerImportActions({
    onBeforeAction: closeActiveSwipeable,
    selectedFilter: toolbar.selectedFilter,
    setLocalError,
  });
  const debouncedSearchQuery = useDebouncedValue(toolbar.searchQuery, 300);
  const effectiveSearchQuery =
    toolbar.searchQuery.trim().length === 0 ? '' : debouncedSearchQuery.trim();
  const isLegacyAndroid =
    isAndroid && typeof Platform.Version === 'number' && Platform.Version <= 32;
  const entry = useQrCodeManagerEntryAnimations({
    animateCodeIds,
    animationToken,
    effectiveSearchQuery,
    isLoading: app.isLoading,
    isRemoteDataMode,
    savedCodes: app.savedCodes,
    selectedFilter: toolbar.selectedFilter,
    t,
  });
  const deleting = useQrCodeManagerDeletingState();
  const remote = useQrCodeManagerRemoteState({
    effectiveSearchQuery,
    selectedFilter: toolbar.selectedFilter,
    sortBy: toolbar.sortBy,
    sortOrder: toolbar.sortOrder,
  });
  const mutations = useQrCodeManagerRemoteMutations(remote, isRemoteDataMode);
  const animateListLayout = useQrCodeManagerLayoutAnimation();
  const animateAppendedCodes = useQrCodeManagerPageAppendAnimation(
    isLegacyAndroid,
    entry.setAnimatedEntryIds,
  );
  const pages = useQrCodeManagerRemotePages({
    animateAppendedCodes,
    animateListLayout,
    isRemoteDataMode,
    mutations,
    remote,
    selectedFilter: toolbar.selectedFilter,
    setLocalError,
    sortBy: toolbar.sortBy,
    sortOrder: toolbar.sortOrder,
  });
  const prefetch = useQrCodeManagerRemotePrefetch({
    animateAppendedCodes,
    effectiveSearchQuery,
    isRemoteDataMode,
    mutations,
    remote,
    selectedFilter: toolbar.selectedFilter,
    sortBy: toolbar.sortBy,
    sortOrder: toolbar.sortOrder,
  });
  const { hasCompletedInitialRemoteLoadRef } = useQrCodeManagerRemoteLifecycle({
    effectiveSearchQuery,
    isRemoteDataMode,
    mutations,
    pages,
    queryChangeToken: `${effectiveSearchQuery}|${toolbar.selectedFilter}|${toolbar.sortBy}|${toolbar.sortOrder}`,
    remote,
    resetLocalPage: useCallback(
      () => toolbar.setLocalCurrentPage(1),
      [toolbar.setLocalCurrentPage],
    ),
  });
  const operations = useQrCodeManagerCodeOperations({ compareCodes: remote.compareCodesBySort, t });
  const { latestProviderSavedCodesRef } = useQrCodeManagerProviderSync({
    ...entry,
    hasCompletedInitialRemoteLoadRef,
    isRemoteDataMode,
    mutations,
    operations,
    remote,
    savedCodes: app.savedCodes,
    selectedFilter: toolbar.selectedFilter,
    syncIsRunning: app.syncRuntimeState.isSyncing,
    syncLastSuccessAt: app.syncRuntimeState.lastSuccessAt,
    syncQueueLength: app.syncQueue.length,
  });
  const list = useQrCodeManagerListModel({
    ...entry,
    ...deleting,
    ...remote,
    compareCodesBySort: remote.compareCodesBySort,
    currentLanguage,
    effectiveSearchQuery,
    isLoadingMoreLocal,
    isRefreshing,
    isRemoteDataMode,
    itemsPerPage: QR_CODE_MANAGER_LOCAL_PAGE_SIZE,
    localCurrentPage: toolbar.localCurrentPage,
    localError,
    pendingOcrCodeImports: app.pendingOcrCodeImports,
    resolvePendingOcrCodeImport: app.resolvePendingOcrCodeImport,
    savedCodes: app.savedCodes,
    searchQuery: toolbar.searchQuery,
    selectedFilter: toolbar.selectedFilter,
    sortBy: toolbar.sortBy,
    sortOrder: toolbar.sortOrder,
    t,
  });
  useQrCodeManagerListEffects({
    ...entry,
    activeDeleteBackfillRef: remote.activeDeleteBackfillRef,
    displayedCodes: list.displayedCodesForRender,
    isDeleteBackfillLoading: remote.isDeleteBackfillLoading,
    isRemoteDataMode,
    localError,
    savedCodes: app.savedCodes,
    setIsDeleteBackfillLoading: remote.setIsDeleteBackfillLoading,
    shouldAnimateCode: entry.shouldAnimateCodeInCurrentList,
  });
  const interactions = useQrCodeManagerListInteractions({
    ...remote,
    ...mutations,
    ...pages,
    ...prefetch,
    activateEntryAnimations: entry.activateEntryAnimations,
    appMode: app.appMode,
    effectiveSearchQuery,
    hasBackendSearchForActiveQuery: list.hasBackendSearchForActiveQuery,
    isLegacyAndroid,
    isLoadingMoreLocal,
    isNetworkAvailable: app.isNetworkAvailable,
    isRefreshing,
    isRemoteDataMode,
    isRemoteSearchMode: list.isRemoteSearchMode,
    isSignedIn: app.isSignedIn,
    itemsPerPage: QR_CODE_MANAGER_LOCAL_PAGE_SIZE,
    localCurrentPage: toolbar.localCurrentPage,
    localFilteredAndSortedCodes: list.localFilteredAndSortedCodes,
    localHasMoreItems: list.localHasMoreItems,
    setIsLoadingMoreLocal,
    setIsRefreshing,
    setLocalCurrentPage: toolbar.setLocalCurrentPage,
    setLocalError,
  });
  const scroll = useQrCodeManagerScrollInteractions({
    ...remote,
    ...prefetch,
    closeActiveSwipeable,
    handleRefresh: interactions.handleRefresh,
    hasBackendSearchForActiveQuery: list.hasBackendSearchForActiveQuery,
    isRefreshing,
    isRemoteDataMode,
    isRemoteSearchMode: list.isRemoteSearchMode,
  });
  const actions = useQrCodeManagerActions({
    app,
    deleting,
    edit,
    effectiveSearchQuery,
    entry,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    list,
    mutations,
    operations,
    pages,
    remote,
    t,
    toolbar,
  });
  const reveal = useQrCodeManagerListReveal(list.isBlockingListLoader);
  const clearLocalError = useCallback(() => setLocalError(null), []);

  return {
    actions,
    clearError: app.clearError,
    clearLocalError,
    codeCategories: app.codeCategories,
    currentLanguage,
    deleting,
    edit,
    entry,
    error: app.error,
    imports,
    interactions,
    isRefreshing,
    list,
    localError,
    reveal,
    scroll,
    swipeInteractionsEnabled: app.swipeInteractionsEnabled,
    t,
    toolbar,
  };
}
