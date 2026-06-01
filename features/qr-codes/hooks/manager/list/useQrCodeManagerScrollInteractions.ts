import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import type { CodePrefetchMode, PrefetchedCodePage } from '@/features/qr-codes/types/QrCodeManager';
import {
  LIST_PREFETCH_COMMIT_DISTANCE_VIEWPORT_MULTIPLIER,
  LIST_PREFETCH_COMMIT_MIN_DISTANCE_PX,
  LIST_PREFETCH_DISTANCE_VIEWPORT_MULTIPLIER,
  LIST_PREFETCH_MIN_DISTANCE_PX,
} from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import { isIos } from '@/shared/utils/Platform';
import { useQrCodeManagerPullToRefresh } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerPullToRefresh';

type UseQrCodeManagerScrollInteractionsOptions = {
  blockLoadMoreUntilUserScrollRef: MutableRefObject<boolean>;
  closeActiveSwipeable: () => void;
  consumePrefetchedCodePage: (mode: CodePrefetchMode, signature: string, offset: number) => boolean;
  handleRefresh: () => Promise<void>;
  hasBackendSearchForActiveQuery: boolean;
  isRefreshing: boolean;
  isRemoteDataMode: boolean;
  isRemoteSearchMode: boolean;
  pendingCodePrefetchCommitRef: MutableRefObject<{
    mode: CodePrefetchMode;
    signature: string;
    offset: number;
  } | null>;
  prefetchRemoteCodesNextPage: () => void;
  prefetchedCodePageRef: MutableRefObject<PrefetchedCodePage | null>;
  remoteBaseSignature: string;
  remoteSearchQuerySignature: string;
  setIsWaitingForPrefetchCommit: Dispatch<SetStateAction<boolean>>;
};

export function useQrCodeManagerScrollInteractions({
  blockLoadMoreUntilUserScrollRef,
  closeActiveSwipeable,
  consumePrefetchedCodePage,
  handleRefresh,
  hasBackendSearchForActiveQuery,
  isRefreshing,
  isRemoteDataMode,
  isRemoteSearchMode,
  pendingCodePrefetchCommitRef,
  prefetchRemoteCodesNextPage,
  prefetchedCodePageRef,
  remoteBaseSignature,
  remoteSearchQuerySignature,
  setIsWaitingForPrefetchCommit,
}: UseQrCodeManagerScrollInteractionsOptions) {
  const {
    handleIosPullBeginDrag,
    handleIosPullRelease,
    handleIosPullScroll,
    iosPullToRefreshVisualHeight,
  } = useQrCodeManagerPullToRefresh({ handleRefresh, isRefreshing });

  const handleListScrollBeginDrag = useCallback(() => {
    closeActiveSwipeable();
    blockLoadMoreUntilUserScrollRef.current = false;
    handleIosPullBeginDrag();
  }, [blockLoadMoreUntilUserScrollRef, closeActiveSwipeable, handleIosPullBeginDrag]);

  const handleListScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (isIos) {
        handleIosPullScroll(event);
      }
      if (!isRemoteDataMode || blockLoadMoreUntilUserScrollRef.current) {
        return;
      }
      const { contentSize, contentOffset, layoutMeasurement } = event.nativeEvent;
      if (contentSize.height <= 0 || layoutMeasurement.height <= 0) {
        return;
      }
      const distanceFromEnd = contentSize.height - (contentOffset.y + layoutMeasurement.height);
      const commitDistance = Math.max(
        layoutMeasurement.height * LIST_PREFETCH_COMMIT_DISTANCE_VIEWPORT_MULTIPLIER,
        LIST_PREFETCH_COMMIT_MIN_DISTANCE_PX,
      );
      const prefetchedPage = prefetchedCodePageRef.current;
      if (distanceFromEnd <= commitDistance && prefetchedPage) {
        const committed =
          isRemoteSearchMode &&
          hasBackendSearchForActiveQuery &&
          prefetchedPage.mode === 'search' &&
          prefetchedPage.signature === remoteSearchQuerySignature
            ? consumePrefetchedCodePage('search', remoteSearchQuerySignature, prefetchedPage.offset)
            : !isRemoteSearchMode &&
                prefetchedPage.mode === 'base' &&
                prefetchedPage.signature === remoteBaseSignature
              ? consumePrefetchedCodePage('base', remoteBaseSignature, prefetchedPage.offset)
              : false;
        if (committed) {
          pendingCodePrefetchCommitRef.current = null;
          setIsWaitingForPrefetchCommit(false);
          return;
        }
      }
      const prefetchDistance = Math.max(
        layoutMeasurement.height * LIST_PREFETCH_DISTANCE_VIEWPORT_MULTIPLIER,
        LIST_PREFETCH_MIN_DISTANCE_PX,
      );
      if (distanceFromEnd <= prefetchDistance) {
        prefetchRemoteCodesNextPage();
      }
    },
    [
      blockLoadMoreUntilUserScrollRef,
      consumePrefetchedCodePage,
      handleIosPullScroll,
      hasBackendSearchForActiveQuery,
      isRemoteDataMode,
      isRemoteSearchMode,
      pendingCodePrefetchCommitRef,
      prefetchedCodePageRef,
      prefetchRemoteCodesNextPage,
      remoteBaseSignature,
      remoteSearchQuerySignature,
      setIsWaitingForPrefetchCommit,
    ],
  );

  return {
    handleIosPullRelease,
    handleListScroll,
    handleListScrollBeginDrag,
    iosPullToRefreshVisualHeight,
  };
}
