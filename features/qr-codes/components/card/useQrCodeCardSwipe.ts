import { useCallback, useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import type { Swipeable } from 'react-native-gesture-handler';
import { isNative } from '@/shared/utils/Platform';
import {
  SWIPE_ACTION_COMPLETION_DURATION_MS,
  SWIPE_ACTION_COMPLETION_OFFSET_PX,
  SWIPE_ACTION_PRESS_GUARD_MS,
  SWIPE_CONFIRM_HORIZONTAL_RATIO,
  SWIPE_CONFIRM_MIN_DISTANCE_PX,
  SWIPE_DOUBLE_ACTION_WINDOW_MS,
  clearActiveQrSwipeable,
  closeOtherActiveQrSwipeable,
} from './QrCodeCardSwipeState';
import type { QrCodeCardSwipeDirection, QrCodeCardSwipeRefs } from './QrCodeCardTypes';
import { useQrCodeCardSwipeLifecycle } from './useQrCodeCardSwipeLifecycle';
import { useQrCodeCardSwipeTouch } from './useQrCodeCardSwipeTouch';

type UseQrCodeCardSwipeOptions = {
  handleEdit: () => void;
  handleDelete: () => void;
};
export function useQrCodeCardSwipe({ handleEdit, handleDelete }: UseQrCodeCardSwipeOptions) {
  const refs: QrCodeCardSwipeRefs = {
    swipeableRef: useRef<Swipeable | null>(null),
    quickActionOpacity: useRef(new Animated.Value(1)).current,
    swipeActionTranslateX: useRef(new Animated.Value(0)).current,
    isSwipeOpenRef: useRef(false),
    isSwipeActionAnimatingRef: useRef(false),
    hasPendingSwipeTranslateResetRef: useRef(false),
    ignoreCardPressUntilRef: useRef(0),
    armedSwipeDirectionRef: useRef<QrCodeCardSwipeDirection | null>(null),
    armedSwipeAtRef: useRef(0),
    armedSwipeClosedAtRef: useRef(0),
    hasClosedSinceArmedRef: useRef(false),
    swipeGestureStartRef: useRef(null),
    swipeGestureLastRef: useRef(null),
    lastSwipeGestureRef: useRef(null),
  };
  const closeSwipeable = useCallback(() => {
    refs.swipeableRef.current?.close();
  }, [refs.swipeableRef]);
  const animateQuickAction = useCallback(
    (toValue: number) => {
      Animated.timing(refs.quickActionOpacity, {
        toValue,
        duration: 170,
        useNativeDriver: isNative,
      }).start();
    },
    [refs.quickActionOpacity],
  );
  const handleEditFromSwipe = useCallback(
    (options?: { skipTranslateReset?: boolean }) => {
      refs.ignoreCardPressUntilRef.current = Date.now() + SWIPE_ACTION_PRESS_GUARD_MS;
      if (!options?.skipTranslateReset) {
        refs.hasPendingSwipeTranslateResetRef.current = false;
        refs.swipeActionTranslateX.setValue(0);
      }
      refs.armedSwipeDirectionRef.current = null;
      refs.armedSwipeAtRef.current = 0;
      refs.armedSwipeClosedAtRef.current = 0;
      refs.hasClosedSinceArmedRef.current = false;
      refs.lastSwipeGestureRef.current = null;
      closeSwipeable();
      handleEdit();
    },
    [closeSwipeable, handleEdit, refs],
  );
  const handleDeleteFromSwipe = useCallback(
    (options?: { skipTranslateReset?: boolean }) => {
      refs.ignoreCardPressUntilRef.current = Date.now() + SWIPE_ACTION_PRESS_GUARD_MS;
      if (!options?.skipTranslateReset) {
        refs.hasPendingSwipeTranslateResetRef.current = false;
        refs.swipeActionTranslateX.setValue(0);
      }
      refs.armedSwipeDirectionRef.current = null;
      refs.armedSwipeAtRef.current = 0;
      refs.armedSwipeClosedAtRef.current = 0;
      refs.hasClosedSinceArmedRef.current = false;
      refs.lastSwipeGestureRef.current = null;
      closeSwipeable();
      handleDelete();
    },
    [closeSwipeable, handleDelete, refs],
  );
  const runSwipeActionCompletionAnimation = useCallback(
    (direction: QrCodeCardSwipeDirection) => {
      if (refs.isSwipeActionAnimatingRef.current) return;
      refs.isSwipeActionAnimatingRef.current = true;
      refs.ignoreCardPressUntilRef.current =
        Date.now() + SWIPE_ACTION_PRESS_GUARD_MS + SWIPE_ACTION_COMPLETION_DURATION_MS;
      const toValue =
        direction === 'right'
          ? -SWIPE_ACTION_COMPLETION_OFFSET_PX
          : SWIPE_ACTION_COMPLETION_OFFSET_PX;
      Animated.timing(refs.swipeActionTranslateX, {
        toValue,
        duration: SWIPE_ACTION_COMPLETION_DURATION_MS,
        useNativeDriver: isNative,
      }).start(({ finished }) => {
        refs.isSwipeActionAnimatingRef.current = false;
        if (!finished) {
          refs.hasPendingSwipeTranslateResetRef.current = false;
          refs.swipeActionTranslateX.setValue(0);
          return;
        }
        refs.hasPendingSwipeTranslateResetRef.current = true;
        requestAnimationFrame(() => {
          if (direction === 'right') {
            handleDeleteFromSwipe({ skipTranslateReset: true });
            return;
          }
          handleEditFromSwipe({ skipTranslateReset: true });
        });
      });
    },
    [handleDeleteFromSwipe, handleEditFromSwipe, refs],
  );

  const isValidHorizontalSwipeGesture = useCallback((dx: number, dy: number) => {
    if (
      Math.abs(dx) < SWIPE_CONFIRM_MIN_DISTANCE_PX ||
      Math.abs(dx) <= Math.abs(dy) * SWIPE_CONFIRM_HORIZONTAL_RATIO
    ) {
      return false;
    }
    return true;
  }, []);
  const matchesSwipeDirection = useCallback((dx: number, direction: QrCodeCardSwipeDirection) => {
    return direction === 'left' ? dx > 0 : dx < 0;
  }, []);
  const attemptSecondSwipeAction = useCallback(
    (dx: number, dy: number): boolean => {
      if (!refs.isSwipeOpenRef.current || refs.isSwipeActionAnimatingRef.current) return false;
      if (!isValidHorizontalSwipeGesture(dx, dy)) return false;

      const armedDirection = refs.armedSwipeDirectionRef.current;
      if (!armedDirection) return false;
      if (Date.now() - refs.armedSwipeAtRef.current >= SWIPE_DOUBLE_ACTION_WINDOW_MS) {
        refs.armedSwipeDirectionRef.current = null;
        refs.armedSwipeClosedAtRef.current = 0;
        refs.hasClosedSinceArmedRef.current = false;
        return false;
      }

      if (armedDirection === 'right' && dx < 0) {
        runSwipeActionCompletionAnimation('right');
        return true;
      }
      if (armedDirection === 'left' && dx > 0) {
        runSwipeActionCompletionAnimation('left');
        return true;
      }
      return false;
    },
    [isValidHorizontalSwipeGesture, refs, runSwipeActionCompletionAnimation],
  );
  const handleCardPress = useCallback(() => {
    const now = Date.now();
    if (now < refs.ignoreCardPressUntilRef.current) return;
    if (refs.isSwipeActionAnimatingRef.current) return;
    if (refs.isSwipeOpenRef.current) {
      closeSwipeable();
      return;
    }
    handleEdit();
  }, [closeSwipeable, handleEdit, refs]);
  const handleCardPressIn = useCallback(() => {
    closeOtherActiveQrSwipeable(refs.swipeableRef.current);
  }, [refs.swipeableRef]);

  useEffect(() => {
    return () => {
      clearActiveQrSwipeable(refs.swipeableRef.current);
    };
  }, [refs.swipeableRef]);

  const touchHandlers = useQrCodeCardSwipeTouch({ refs, attemptSecondSwipeAction });
  const lifecycleHandlers = useQrCodeCardSwipeLifecycle({
    refs,
    animateQuickAction,
    runSwipeActionCompletionAnimation,
    isValidHorizontalSwipeGesture,
    matchesSwipeDirection,
    handleDeleteFromSwipe,
    handleEditFromSwipe,
  });

  return {
    refs,
    handleCardPress,
    handleCardPressIn,
    handleEditFromSwipe,
    handleDeleteFromSwipe,
    ...touchHandlers,
    ...lifecycleHandlers,
  };
}
