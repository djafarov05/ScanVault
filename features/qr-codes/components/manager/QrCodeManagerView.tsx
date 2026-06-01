import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { QrCodeManagerActionOverlay } from '@/features/qr-codes/components/manager/QrCodeManagerActionOverlay';
import { QrCodeManagerControlModals } from '@/features/qr-codes/components/manager/QrCodeManagerControlModals';
import { QrCodeManagerEditModal } from '@/features/qr-codes/components/manager/QrCodeManagerEditModal';
import { QrCodeManagerHeaderControls } from '@/features/qr-codes/components/manager/QrCodeManagerHeaderControls';
import { QrCodeManagerListContent } from '@/features/qr-codes/components/manager/QrCodeManagerListContent';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { THEME_IDS } from '@/shared/constants/Themes';
import { closeActiveQrSwipeable } from '@/features/qr-codes/components/card/QrCodeCard';
import type { QrCodeManagerViewProps } from '@/features/qr-codes/types/QrCodeManagerUi';

export function QrCodeManagerView({
  activeSearchQuery,
  animatedEntryIdSet,
  clearError,
  clearLocalError,
  closeDeleteCodeConfirm,
  closeEditModal,
  codeCategories,
  completeEntryAnimation,
  currentLanguage,
  deleteCodeLabel,
  deletingCodeIdSet,
  disableDeleteConfirmOnConfirm,
  displayedCodesForRender,
  editCategory,
  editLabel,
  error,
  filters,
  galleryImportAnim,
  handleClearSearch,
  handleDeleteAllCodes,
  handleDeleteCodeAnimationComplete,
  handleEditLabelChange,
  handleImportFromGallery,
  handleIosPullRelease,
  handleListScroll,
  handleListScrollBeginDrag,
  handleRefresh,
  handleSaveEdit,
  handleScanCode,
  handleSearchQueryChange,
  handleSelectFilter,
  handleSort,
  hasPendingCodeSkeletons,
  insets,
  iosPullToRefreshVisualHeight,
  isDeleteBackfillAwaiting,
  isImportingCodeFromGallery,
  isImportingFromGallery,
  isInitialListLoading,
  isLoadingMore,
  isRefreshing,
  isSearchAwaitingBackend,
  labelError,
  listExtraData,
  listRevealOpacity,
  listRevealScale,
  loadMoreItems,
  localError,
  openEditModal,
  pendingCodeSkeletonItems,
  preparedEntryIdSet,
  requestDeleteCode,
  scaleAnim,
  searchQuery,
  selectedFilter,
  setDisableDeleteConfirmOnConfirm,
  setEditCategory,
  setShowDeleteAllModal,
  setShowSortModal,
  shouldShowFilterControls,
  shouldShowHeaderActions,
  showDeleteAllModal,
  showEditModal,
  showSortModal,
  pendingDeleteCodeId,
  confirmDeleteCode,
  confirmDeleteAllCodes,
  slideAnim,
  sortBy,
  sortOrder,
  styles,
  swipeInteractionsEnabled,
  t,
  theme,
}: QrCodeManagerViewProps) {
  const screenGradientColors =
    theme.id === THEME_IDS.horizon
      ? theme.gradients.screenBackground
      : theme.gradients.screenBackgroundSubtle;

  return (
    <LinearGradient colors={screenGradientColors} style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top }]}>
        <QrCodeManagerHeaderControls
          filters={filters}
          selectedFilter={selectedFilter}
          shouldShowFilterControls={shouldShowFilterControls}
          shouldShowHeaderActions={shouldShowHeaderActions}
          searchQuery={searchQuery}
          onSelectFilter={handleSelectFilter}
          onSearchQueryChange={handleSearchQueryChange}
          onClearSearch={handleClearSearch}
          onOpenSortModal={() => {
            closeActiveQrSwipeable();
            setShowSortModal(true);
          }}
          onDeleteAllCodes={handleDeleteAllCodes}
          t={t}
          theme={theme}
          styles={styles}
        />

        <QrCodeManagerListContent
          isInitialListLoading={isInitialListLoading}
          isDeleteBackfillAwaiting={isDeleteBackfillAwaiting}
          isSearchAwaitingBackend={isSearchAwaitingBackend}
          displayedCodesForRender={displayedCodesForRender}
          hasPendingCodeSkeletons={hasPendingCodeSkeletons}
          pendingCodeSkeletonItems={pendingCodeSkeletonItems}
          activeSearchQuery={activeSearchQuery}
          selectedFilter={selectedFilter}
          listRevealOpacity={listRevealOpacity}
          listRevealScale={listRevealScale}
          listExtraData={listExtraData}
          currentLanguage={currentLanguage}
          deletingCodeIdSet={deletingCodeIdSet}
          preparedEntryIdSet={preparedEntryIdSet}
          animatedEntryIdSet={animatedEntryIdSet}
          swipeInteractionsEnabled={swipeInteractionsEnabled}
          isRefreshing={isRefreshing}
          isLoadingMore={isLoadingMore}
          iosPullToRefreshVisualHeight={iosPullToRefreshVisualHeight}
          onEditCode={openEditModal}
          onDeleteCode={requestDeleteCode}
          onAnimationComplete={completeEntryAnimation}
          onDeleteAnimationComplete={handleDeleteCodeAnimationComplete}
          onRefresh={handleRefresh}
          onListScrollBeginDrag={handleListScrollBeginDrag}
          onListScroll={handleListScroll}
          onIosPullRelease={handleIosPullRelease}
          onLoadMoreItems={loadMoreItems}
          t={t}
          theme={theme}
          styles={styles}
        />

        <QrCodeManagerActionOverlay
          isImportingCodeFromGallery={isImportingCodeFromGallery}
          isImportingFromGallery={isImportingFromGallery}
          galleryImportAnim={galleryImportAnim}
          onImportFromGallery={handleImportFromGallery}
          onScanCode={handleScanCode}
          t={t}
          theme={theme}
          styles={styles}
        />

        <QrCodeManagerControlModals
          showSortModal={showSortModal}
          showDeleteAllModal={showDeleteAllModal}
          showDeleteCodeModal={pendingDeleteCodeId !== null}
          deleteCodeLabel={deleteCodeLabel}
          disableDeleteConfirmOnConfirm={disableDeleteConfirmOnConfirm}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortSelect={handleSort}
          onCloseSortModal={() => setShowSortModal(false)}
          onCloseDeleteCodeModal={closeDeleteCodeConfirm}
          onToggleDisableDeleteConfirmOnConfirm={() =>
            setDisableDeleteConfirmOnConfirm((currentValue) => !currentValue)
          }
          onConfirmDeleteCode={confirmDeleteCode}
          onCloseDeleteAllModal={() => setShowDeleteAllModal(false)}
          onConfirmDeleteAll={confirmDeleteAllCodes}
          t={t}
          theme={theme}
          styles={styles}
        />

        <QrCodeManagerEditModal
          visible={showEditModal}
          slideAnim={slideAnim}
          scaleAnim={scaleAnim}
          editLabel={editLabel}
          labelError={labelError}
          editCategory={editCategory}
          codeCategories={codeCategories}
          onClose={closeEditModal}
          onSave={handleSaveEdit}
          onEditLabelChange={handleEditLabelChange}
          onSelectCategory={setEditCategory}
          t={t}
          theme={theme}
          styles={styles}
        />

        <ErrorToast
          message={localError || error || ''}
          visible={!!(localError || error)}
          onDismiss={() => {
            clearLocalError();
            clearError();
          }}
        />
      </View>
    </LinearGradient>
  );
}
