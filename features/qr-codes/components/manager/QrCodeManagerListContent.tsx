import React from 'react';
import { ActivityIndicator, Animated, Text, View } from 'react-native';
import { QrCode, Search } from 'lucide-react-native';
import { AnimatedQrCodeListItem } from '@/features/qr-codes/components/list/AnimatedQrCodeListItem';
import { QrCodeManagerRefreshableList } from '@/features/qr-codes/components/manager/QrCodeManagerRefreshableList';
import { SavedCodeSkeletonItem } from '@/features/qr-codes/components/list/SavedCodeSkeletonItem';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { QrCodeManagerListContentProps } from '@/features/qr-codes/types/QrCodeManagerUi';

export function QrCodeManagerListContent({
  isInitialListLoading,
  isDeleteBackfillAwaiting,
  isSearchAwaitingBackend,
  displayedCodesForRender,
  hasPendingCodeSkeletons,
  pendingCodeSkeletonItems,
  activeSearchQuery,
  selectedFilter,
  listRevealOpacity,
  listRevealScale,
  listExtraData,
  currentLanguage,
  deletingCodeIdSet,
  preparedEntryIdSet,
  animatedEntryIdSet,
  swipeInteractionsEnabled,
  isRefreshing,
  isLoadingMore,
  iosPullToRefreshVisualHeight,
  onEditCode,
  onDeleteCode,
  onAnimationComplete,
  onDeleteAnimationComplete,
  onRefresh,
  onListScrollBeginDrag,
  onListScroll,
  onIosPullRelease,
  onLoadMoreItems,
  t,
  theme,
  styles,
}: QrCodeManagerListContentProps) {
  const keyExtractor = (item: SavedCode) => item.id;
  const pendingCodeSkeletonHeader =
    pendingCodeSkeletonItems.length === 0 ? null : (
      <View style={styles.listSkeletonSection}>
        {pendingCodeSkeletonItems.slice(0, 3).map((pendingItem) => (
          <SavedCodeSkeletonItem key={`pending-code-${pendingItem.id}`} showAnalyzingOverlay />
        ))}
      </View>
    );
  const renderCodeItem = ({ item, index }: { item: SavedCode; index: number }) => (
    <AnimatedQrCodeListItem
      code={item}
      languageCode={currentLanguage}
      onEditCode={onEditCode}
      onDeleteCode={onDeleteCode}
      swipeInteractionsEnabled={swipeInteractionsEnabled}
      isPrepared={preparedEntryIdSet.has(item.id)}
      isDeleting={deletingCodeIdSet.has(item.id)}
      shouldAnimate={animatedEntryIdSet.has(item.id)}
      animationIndex={index}
      onAnimationComplete={onAnimationComplete}
      onDeleteAnimationComplete={onDeleteAnimationComplete}
    />
  );
  const listRevealAnimatedStyle = {
    opacity: listRevealOpacity,
    transform: [{ scale: listRevealScale }],
  };
  const isBlockingListLoader =
    isInitialListLoading || isDeleteBackfillAwaiting || isSearchAwaitingBackend;
  const hasNoData = displayedCodesForRender.length === 0 && !hasPendingCodeSkeletons;
  const emptyComponent =
    hasNoData && !isBlockingListLoader ? (
      activeSearchQuery.length === 0 && selectedFilter === 'all' ? (
        <View style={styles.emptyState}>
          <QrCode size={64} color={theme.colors.primary} />
          <Text style={styles.emptyTitle}>{t('qrManager.noCodesTitle')}</Text>
          <Text style={styles.emptyDescription}>{t('qrManager.noCodesOnline')}</Text>
        </View>
      ) : (
        <View style={styles.emptySearchState}>
          <Search size={64} color={theme.colors.primary} />
          <Text style={styles.emptyTitle}>{t('qrManager.noSearchResults')}</Text>
        </View>
      )
    ) : null;

  return (
    <View style={styles.listRevealContainer}>
      <Animated.View style={[styles.listRevealContainer, listRevealAnimatedStyle]}>
        <QrCodeManagerRefreshableList
          data={displayedCodesForRender}
          extraData={listExtraData}
          emptyComponent={emptyComponent}
          listHeaderComponent={pendingCodeSkeletonHeader}
          hasListHeader={hasPendingCodeSkeletons}
          theme={theme}
          styles={styles}
          keyExtractor={keyExtractor}
          renderCodeItem={renderCodeItem}
          isRefreshing={isRefreshing}
          isLoadingMore={isLoadingMore}
          handleRefresh={onRefresh}
          handleListScrollBeginDrag={onListScrollBeginDrag}
          handleListScroll={onListScroll}
          handleIosPullRelease={onIosPullRelease}
          loadMoreItems={onLoadMoreItems}
          iosPullToRefreshVisualHeight={iosPullToRefreshVisualHeight}
        />
      </Animated.View>
      {isBlockingListLoader && (
        <View style={[styles.pullRefreshOverlay, styles.pointerEventsNone]}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      )}
    </View>
  );
}
