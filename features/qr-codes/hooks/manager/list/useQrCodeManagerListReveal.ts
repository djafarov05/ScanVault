import { useEffect, useRef } from 'react';
import { Animated, AppState } from 'react-native';
import { isAndroid, isNative } from '@/shared/utils/Platform';

export function useQrCodeManagerListReveal(isBlockingListLoader: boolean) {
  const listRevealOpacity = useRef(new Animated.Value(1)).current;
  const listRevealScale = useRef(new Animated.Value(1)).current;
  const hasPendingListRevealRef = useRef(false);
  const listRevealAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    let lastAppState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const isReturningToApp =
        nextAppState === 'active' && (lastAppState === 'inactive' || lastAppState === 'background');
      lastAppState = nextAppState;
      if (!isReturningToApp) {
        return;
      }
      listRevealAnimationRef.current?.stop();
      listRevealAnimationRef.current = null;
      hasPendingListRevealRef.current = false;
      listRevealOpacity.setValue(1);
      listRevealScale.setValue(1);
    });
    return () => subscription.remove();
  }, [listRevealOpacity, listRevealScale]);

  useEffect(() => {
    return () => {
      listRevealAnimationRef.current?.stop();
      listRevealAnimationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (isAndroid) {
      listRevealAnimationRef.current?.stop();
      listRevealAnimationRef.current = null;
      hasPendingListRevealRef.current = false;
      listRevealOpacity.setValue(1);
      listRevealScale.setValue(1);
      return;
    }

    if (isBlockingListLoader) {
      listRevealAnimationRef.current?.stop();
      listRevealAnimationRef.current = null;
      hasPendingListRevealRef.current = true;
      listRevealOpacity.setValue(0.08);
      listRevealScale.setValue(0.992);
      return;
    }

    if (!hasPendingListRevealRef.current) {
      return;
    }

    const animation = Animated.parallel([
      Animated.timing(listRevealOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: isNative,
      }),
      Animated.spring(listRevealScale, {
        toValue: 1,
        damping: 19,
        stiffness: 240,
        mass: 0.9,
        useNativeDriver: isNative,
      }),
    ]);
    listRevealAnimationRef.current = animation;
    animation.start(({ finished }) => {
      if (listRevealAnimationRef.current === animation) {
        listRevealAnimationRef.current = null;
      }
      if (finished) {
        hasPendingListRevealRef.current = false;
      }
    });
  }, [isBlockingListLoader, listRevealOpacity, listRevealScale]);

  return { listRevealOpacity, listRevealScale };
}
