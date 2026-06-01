import { useCallback } from 'react';
import type { NativeSyntheticEvent, NativeTouchEvent } from 'react-native';
import type { QrCodeCardSwipeRefs } from './QrCodeCardTypes';

type UseQrCodeCardSwipeTouchOptions = {
  refs: QrCodeCardSwipeRefs;
  attemptSecondSwipeAction: (dx: number, dy: number) => boolean;
};

export function useQrCodeCardSwipeTouch({
  refs,
  attemptSecondSwipeAction,
}: UseQrCodeCardSwipeTouchOptions) {
  const handleSwipeTouchStart = useCallback(
    (event: NativeSyntheticEvent<NativeTouchEvent>) => {
      const point = event.nativeEvent.touches[0];
      if (!point) {
        return;
      }

      const payload = { x: point.pageX, y: point.pageY, at: Date.now() };
      refs.swipeGestureStartRef.current = payload;
      refs.swipeGestureLastRef.current = payload;
    },
    [refs],
  );

  const handleSwipeTouchMove = useCallback(
    (event: NativeSyntheticEvent<NativeTouchEvent>) => {
      const point = event.nativeEvent.touches[0];
      if (!point) {
        return;
      }
      refs.swipeGestureLastRef.current = { x: point.pageX, y: point.pageY, at: Date.now() };
    },
    [refs],
  );

  const handleSwipeTouchCancel = useCallback(() => {
    refs.swipeGestureStartRef.current = null;
    refs.swipeGestureLastRef.current = null;
  }, [refs]);

  const handleSwipeTouchEnd = useCallback(
    (event: NativeSyntheticEvent<NativeTouchEvent>) => {
      const start = refs.swipeGestureStartRef.current;
      const changedPoint = event.nativeEvent.changedTouches[0];
      const endX = changedPoint?.pageX ?? refs.swipeGestureLastRef.current?.x;
      const endY = changedPoint?.pageY ?? refs.swipeGestureLastRef.current?.y;
      const durationMs = start ? Date.now() - start.at : 0;
      refs.swipeGestureStartRef.current = null;
      refs.swipeGestureLastRef.current = null;

      if (!start || endX == null || endY == null) {
        return;
      }

      const dx = endX - start.x;
      const dy = endY - start.y;
      refs.lastSwipeGestureRef.current = { dx, dy, durationMs, at: Date.now() };
      if (refs.isSwipeOpenRef.current && refs.armedSwipeDirectionRef.current) {
        void attemptSecondSwipeAction(dx, dy);
      }
    },
    [attemptSecondSwipeAction, refs],
  );

  return {
    handleSwipeTouchStart,
    handleSwipeTouchMove,
    handleSwipeTouchCancel,
    handleSwipeTouchEnd,
  };
}
