import React from 'react';
import { ActivityIndicator, Animated, FlatList, RefreshControl, View } from 'react-native';
import type { QrCodeManagerRefreshableListProps } from '@/features/qr-codes/types/QrCodeManagerUi';
import { IOS_PULL_TO_REFRESH_VISUAL_HEIGHT } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import {
  LIST_INITIAL_NUM_TO_RENDER,
  LIST_MAX_TO_RENDER_PER_BATCH,
  LIST_UPDATE_BATCHING_PERIOD_MS,
  LIST_WINDOW_SIZE,
} from '@/shared/constants/listMotion';
import { isIos, isAndroid, isNative } from '@/shared/utils/Platform';

export function QrCodeManagerRefreshableList({
  data,
  extraData,
  emptyComponent,
  listHeaderComponent,
  hasListHeader = false,
  theme,
  styles,
  keyExtractor,
  renderCodeItem,
  isRefreshing,
  isLoadingMore,
  handleRefresh,
  handleListScrollBeginDrag,
  handleListScroll,
  handleIosPullRelease,
  loadMoreItems,
  iosPullToRefreshVisualHeight,
}: QrCodeManagerRefreshableListProps) {
  return (
    <View style={styles.codesListContainer}>
      {isIos && (
        <Animated.View
          style={[
            styles.pullRefreshOverlay,
            styles.pointerEventsNone,
            {
              opacity: iosPullToRefreshVisualHeight.interpolate({
                inputRange: [0, 10, IOS_PULL_TO_REFRESH_VISUAL_HEIGHT],
                outputRange: [0, 0.45, 1],
                extrapolate: 'clamp',
              }),
              transform: [
                {
                  scale: iosPullToRefreshVisualHeight.interpolate({
                    inputRange: [0, IOS_PULL_TO_REFRESH_VISUAL_HEIGHT],
                    outputRange: [0.86, 1],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        >
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </Animated.View>
      )}
      <Animated.View
        style={[
          styles.pullRefreshListWrapper,
          isIos ? { transform: [{ translateY: iosPullToRefreshVisualHeight }] } : null,
        ]}
      >
        <FlatList
          data={data}
          extraData={extraData}
          keyExtractor={keyExtractor}
          renderItem={renderCodeItem}
          refreshControl={
            isAndroid ? (
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                progressViewOffset={8}
                colors={[theme.colors.primary]}
                progressBackgroundColor={theme.colors.backgroundSecondary}
              />
            ) : undefined
          }
          onScrollBeginDrag={handleListScrollBeginDrag}
          onScroll={handleListScroll}
          onScrollEndDrag={isIos ? handleIosPullRelease : undefined}
          scrollEventThrottle={16}
          alwaysBounceVertical={isIos}
          bounces={isIos}
          contentContainerStyle={
            data.length === 0 && !hasListHeader
              ? styles.emptyListContentContainer
              : styles.listContainer
          }
          ListHeaderComponent={listHeaderComponent}
          ListEmptyComponent={emptyComponent ?? null}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={isAndroid ? false : isNative}
          initialNumToRender={
            isAndroid ? Math.max(12, LIST_INITIAL_NUM_TO_RENDER) : LIST_INITIAL_NUM_TO_RENDER
          }
          maxToRenderPerBatch={
            isAndroid ? Math.max(12, LIST_MAX_TO_RENDER_PER_BATCH) : LIST_MAX_TO_RENDER_PER_BATCH
          }
          windowSize={isAndroid ? Math.max(11, LIST_WINDOW_SIZE) : LIST_WINDOW_SIZE}
          updateCellsBatchingPeriod={
            isAndroid
              ? Math.min(16, LIST_UPDATE_BATCHING_PERIOD_MS)
              : LIST_UPDATE_BATCHING_PERIOD_MS
          }
          onEndReached={data.length > 0 ? loadMoreItems : undefined}
          onEndReachedThreshold={0.1}
          ListFooterComponent={() => {
            if (isRefreshing || data.length === 0) {
              return null;
            }
            if (isLoadingMore) {
              return (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                </View>
              );
            }
            return null;
          }}
        />
      </Animated.View>
    </View>
  );
}
