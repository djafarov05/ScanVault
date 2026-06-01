import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { closeActiveQrSwipeable } from '@/features/qr-codes/components/card/QrCodeCard';
import { createStyles } from '@/features/qr-codes/screens/QrCodeManagerScreen.styles';
import { QR_CODE_MANAGER_FILTERS } from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useQrCodeManagerDataController } from '@/features/qr-codes/hooks/manager/data/useQrCodeManagerDataController';

export function useQrCodeManagerController() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const data = useQrCodeManagerDataController({
    closeActiveSwipeable: closeActiveQrSwipeable,
  });
  const animatedEntryIdSet = useMemo(
    () => new Set(data.entry.animatedEntryIds),
    [data.entry.animatedEntryIds],
  );
  const preparedEntryIdSet = useMemo(
    () => new Set(data.entry.preparedEntryIds),
    [data.entry.preparedEntryIds],
  );

  return {
    activeSearchQuery: data.list.activeSearchQuery,
    animatedEntryIdSet,
    clearError: data.clearError,
    clearLocalError: data.clearLocalError,
    closeDeleteCodeConfirm: data.actions.closeDeleteCodeConfirm,
    closeEditModal: data.edit.closeEditModal,
    codeCategories: data.codeCategories,
    completeEntryAnimation: data.entry.completeEntryAnimation,
    confirmDeleteAllCodes: data.actions.confirmDeleteAllCodes,
    confirmDeleteCode: data.actions.confirmDeleteCode,
    currentLanguage: data.currentLanguage,
    deleteCodeLabel: data.actions.deleteCodeLabel,
    deletingCodeIdSet: data.deleting.deletingCodeIdSet,
    disableDeleteConfirmOnConfirm: data.actions.disableDeleteConfirmOnConfirm,
    displayedCodesForRender: data.list.displayedCodesForRender,
    editCategory: data.edit.editCategory,
    editLabel: data.edit.editLabel,
    error: data.error,
    filters: QR_CODE_MANAGER_FILTERS,
    galleryImportAnim: data.imports.galleryImportAnim,
    handleClearSearch: data.toolbar.handleClearSearch,
    handleDeleteAllCodes: data.actions.handleDeleteAllCodes,
    handleDeleteCodeAnimationComplete: data.actions.handleDeleteCodeAnimationComplete,
    handleEditLabelChange: data.edit.handleEditLabelChange,
    handleImportFromGallery: data.imports.handleImportFromGallery,
    handleIosPullRelease: data.scroll.handleIosPullRelease,
    handleListScroll: data.scroll.handleListScroll,
    handleListScrollBeginDrag: data.scroll.handleListScrollBeginDrag,
    handleRefresh: data.interactions.handleRefresh,
    handleSaveEdit: data.actions.handleSaveEdit,
    handleScanCode: data.imports.handleScanCode,
    handleSearchQueryChange: data.toolbar.handleSearchQueryChange,
    handleSelectFilter: data.toolbar.handleSelectFilter,
    handleSort: data.toolbar.handleSort,
    hasPendingCodeSkeletons: data.list.hasPendingCodeSkeletons,
    insets,
    iosPullToRefreshVisualHeight: data.scroll.iosPullToRefreshVisualHeight,
    isDeleteBackfillAwaiting: data.list.isDeleteBackfillAwaiting,
    isImportingCodeFromGallery: data.imports.isImportingCodeFromGallery,
    isImportingFromGallery: data.imports.isImportingFromGallery,
    isInitialListLoading: data.list.isInitialListLoading,
    isLoadingMore: data.list.isLoadingMore,
    isRefreshing: data.isRefreshing,
    isSearchAwaitingBackend: data.list.isSearchAwaitingBackend,
    labelError: data.edit.labelError,
    listExtraData: data.list.listExtraData,
    listRevealOpacity: data.reveal.listRevealOpacity,
    listRevealScale: data.reveal.listRevealScale,
    loadMoreItems: data.interactions.loadMoreItems,
    localError: data.localError,
    openEditModal: data.edit.openEditModal,
    pendingCodeSkeletonItems: data.list.pendingCodeSkeletonItems,
    pendingDeleteCodeId: data.actions.pendingDeleteCodeId,
    preparedEntryIdSet,
    requestDeleteCode: data.actions.requestDeleteCode,
    scaleAnim: data.edit.scaleAnim,
    searchQuery: data.toolbar.searchQuery,
    selectedFilter: data.toolbar.selectedFilter,
    setDisableDeleteConfirmOnConfirm: data.actions.setDisableDeleteConfirmOnConfirm,
    setEditCategory: data.edit.setEditCategory,
    setShowDeleteAllModal: data.actions.setShowDeleteAllModal,
    setShowSortModal: data.toolbar.setShowSortModal,
    shouldShowFilterControls: data.list.shouldShowFilterControls,
    shouldShowHeaderActions: data.list.shouldShowHeaderActions,
    showDeleteAllModal: data.actions.showDeleteAllModal,
    showEditModal: data.edit.showEditModal,
    showSortModal: data.toolbar.showSortModal,
    slideAnim: data.edit.slideAnim,
    sortBy: data.toolbar.sortBy,
    sortOrder: data.toolbar.sortOrder,
    styles,
    swipeInteractionsEnabled: data.swipeInteractionsEnabled,
    t: data.t,
    theme,
  };
}
