import { useCallback, useEffect, useRef } from 'react';
import { Animated, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import {
  IOS_PULL_TO_REFRESH_MAX_HEIGHT,
  IOS_PULL_TO_REFRESH_TRIGGER,
  IOS_PULL_TO_REFRESH_VISUAL_HEIGHT,
} from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import { isIos } from '@/shared/utils/Platform';

type UseQrCodeManagerPullToRefreshOptions = {
  handleRefresh: () => Promise<void>;
  isRefreshing: boolean;
};

export function useQrCodeManagerPullToRefresh({
  handleRefresh,
  isRefreshing,
}: UseQrCodeManagerPullToRefreshOptions) {
  const iosPullToRefreshArmedRef = useRef(false);
  const isIosPullDraggingRef = useRef(false);
  const iosPullToRefreshVisualHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isIos) {
      return;
    }
    if (!isRefreshing) {
      iosPullToRefreshArmedRef.current = false;
      isIosPullDraggingRef.current = false;
    }
    Animated.spring(iosPullToRefreshVisualHeight, {
      toValue: isRefreshing ? IOS_PULL_TO_REFRESH_VISUAL_HEIGHT : 0,
      damping: 22,
      stiffness: 210,
      mass: 0.95,
      useNativeDriver: false,
    }).start();
  }, [iosPullToRefreshVisualHeight, isRefreshing]);

  const handleIosPullBeginDrag = useCallback(() => {
    if (isIos) {
      isIosPullDraggingRef.current = true;
    }
  }, []);

  const handleIosPullScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!isIos) {
        return;
      }
      const offsetY = event.nativeEvent.contentOffset.y;
      if (!isRefreshing && isIosPullDraggingRef.current) {
        iosPullToRefreshVisualHeight.setValue(
          offsetY < 0 ? Math.min(-offsetY, IOS_PULL_TO_REFRESH_MAX_HEIGHT) : 0,
        );
        if (offsetY <= -IOS_PULL_TO_REFRESH_TRIGGER) {
          iosPullToRefreshArmedRef.current = true;
        } else if (offsetY >= -8) {
          iosPullToRefreshArmedRef.current = false;
        }
      }
    },
    [iosPullToRefreshVisualHeight, isRefreshing],
  );

  const handleIosPullRelease = useCallback(() => {
    if (!isIos || isRefreshing) {
      isIosPullDraggingRef.current = false;
      return;
    }
    isIosPullDraggingRef.current = false;
    const shouldRefresh = iosPullToRefreshArmedRef.current;
    iosPullToRefreshArmedRef.current = false;
    Animated.spring(iosPullToRefreshVisualHeight, {
      toValue: shouldRefresh ? IOS_PULL_TO_REFRESH_VISUAL_HEIGHT : 0,
      damping: 22,
      stiffness: 210,
      mass: 0.95,
      useNativeDriver: false,
    }).start();
    if (shouldRefresh) {
      void handleRefresh();
    }
  }, [handleRefresh, iosPullToRefreshVisualHeight, isRefreshing]);

  return {
    handleIosPullBeginDrag,
    handleIosPullRelease,
    handleIosPullScroll,
    iosPullToRefreshVisualHeight,
  };
}
