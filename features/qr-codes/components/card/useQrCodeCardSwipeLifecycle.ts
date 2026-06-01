import { useCallback } from 'react';
import {
  SWIPE_CLOSE_PRESS_GUARD_MS,
  SWIPE_DOUBLE_ACTION_WINDOW_MS,
  SWIPE_FULL_ACTION_DISTANCE_PX,
  SWIPE_OPEN_PRESS_GUARD_MS,
  clearActiveQrSwipeable,
  closeOtherActiveQrSwipeable,
  setActiveQrSwipeable,
} from './QrCodeCardSwipeState';
import type { QrCodeCardSwipeDirection, QrCodeCardSwipeRefs } from './QrCodeCardTypes';

type UseQrCodeCardSwipeLifecycleOptions = {
  refs: QrCodeCardSwipeRefs;
  animateQuickAction: (toValue: number) => void;
  runSwipeActionCompletionAnimation: (direction: QrCodeCardSwipeDirection) => void;
  isValidHorizontalSwipeGesture: (dx: number, dy: number) => boolean;
  matchesSwipeDirection: (dx: number, direction: QrCodeCardSwipeDirection) => boolean;
  handleDeleteFromSwipe: () => void;
  handleEditFromSwipe: () => void;
};

export function useQrCodeCardSwipeLifecycle({
  refs,
  animateQuickAction,
  runSwipeActionCompletionAnimation,
  isValidHorizontalSwipeGesture,
  matchesSwipeDirection,
  handleDeleteFromSwipe,
  handleEditFromSwipe,
}: UseQrCodeCardSwipeLifecycleOptions) {
  const handleSwipeableWillOpen = useCallback(
    (direction: QrCodeCardSwipeDirection) => {
      animateQuickAction(0);
      const now = Date.now();
      const isSecondSwipe =
        refs.isSwipeOpenRef.current &&
        refs.armedSwipeDirectionRef.current === direction &&
        now - refs.armedSwipeAtRef.current < SWIPE_DOUBLE_ACTION_WINDOW_MS;
      if (isSecondSwipe) {
        runSwipeActionCompletionAnimation(direction);
      }
    },
    [animateQuickAction, refs, runSwipeActionCompletionAnimation],
  );

  const handleSwipeableOpen = useCallback(
    (direction: QrCodeCardSwipeDirection) => {
      const now = Date.now();
      const wasSwipeOpen = refs.isSwipeOpenRef.current;
      refs.swipeGestureStartRef.current = null;
      refs.swipeGestureLastRef.current = null;
      refs.isSwipeOpenRef.current = true;
      refs.ignoreCardPressUntilRef.current = now + SWIPE_OPEN_PRESS_GUARD_MS;
      closeOtherActiveQrSwipeable(refs.swipeableRef.current);
      setActiveQrSwipeable(refs.swipeableRef.current);

      if (
        refs.armedSwipeDirectionRef.current &&
        now - refs.armedSwipeAtRef.current >= SWIPE_DOUBLE_ACTION_WINDOW_MS
      ) {
        refs.armedSwipeDirectionRef.current = null;
        refs.armedSwipeClosedAtRef.current = 0;
        refs.hasClosedSinceArmedRef.current = false;
      }

      const isSecondSwipe =
        wasSwipeOpen &&
        refs.armedSwipeDirectionRef.current === direction &&
        now - refs.armedSwipeAtRef.current < SWIPE_DOUBLE_ACTION_WINDOW_MS;
      if (isSecondSwipe) {
        runSwipeActionCompletionAnimation(direction);
        return;
      }

      const lastGesture = refs.lastSwipeGestureRef.current;
      const isFullSwipe =
        Boolean(lastGesture) &&
        isValidHorizontalSwipeGesture(lastGesture?.dx ?? 0, lastGesture?.dy ?? 0) &&
        matchesSwipeDirection(lastGesture?.dx ?? 0, direction) &&
        Math.abs(lastGesture?.dx ?? 0) >= SWIPE_FULL_ACTION_DISTANCE_PX;
      if (isFullSwipe) {
        refs.armedSwipeDirectionRef.current = null;
        refs.armedSwipeClosedAtRef.current = 0;
        refs.hasClosedSinceArmedRef.current = false;
        if (direction === 'right') {
          handleDeleteFromSwipe();
        } else {
          handleEditFromSwipe();
        }
        return;
      }

      refs.armedSwipeDirectionRef.current = direction;
      refs.armedSwipeAtRef.current = now;
      refs.armedSwipeClosedAtRef.current = 0;
      refs.hasClosedSinceArmedRef.current = false;
    },
    [
      handleDeleteFromSwipe,
      handleEditFromSwipe,
      isValidHorizontalSwipeGesture,
      matchesSwipeDirection,
      refs,
      runSwipeActionCompletionAnimation,
    ],
  );

  const handleSwipeableWillClose = useCallback(() => {
    animateQuickAction(1);
    if (refs.armedSwipeDirectionRef.current && refs.armedSwipeClosedAtRef.current === 0) {
      refs.hasClosedSinceArmedRef.current = true;
      refs.armedSwipeClosedAtRef.current = Date.now();
    }
  }, [animateQuickAction, refs]);

  const handleSwipeableClose = useCallback(() => {
    const now = Date.now();
    refs.swipeGestureStartRef.current = null;
    refs.swipeGestureLastRef.current = null;
    animateQuickAction(1);
    if (refs.hasPendingSwipeTranslateResetRef.current) {
      refs.hasPendingSwipeTranslateResetRef.current = false;
      refs.swipeActionTranslateX.setValue(0);
    }
    refs.isSwipeOpenRef.current = false;
    refs.ignoreCardPressUntilRef.current = now + SWIPE_CLOSE_PRESS_GUARD_MS;
    if (refs.armedSwipeDirectionRef.current) {
      refs.hasClosedSinceArmedRef.current = true;
      refs.armedSwipeClosedAtRef.current = now;
    }
    clearActiveQrSwipeable(refs.swipeableRef.current);
  }, [animateQuickAction, refs]);

  return {
    handleSwipeableWillOpen,
    handleSwipeableOpen,
    handleSwipeableWillClose,
    handleSwipeableClose,
  };
}
