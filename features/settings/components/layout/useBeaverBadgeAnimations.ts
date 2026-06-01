import React from 'react';
import { Animated, Easing } from 'react-native';
import { isNative } from '@/shared/utils/Platform';

const clearAnimLoop = (
  loopRef: { current: Animated.CompositeAnimation | null },
  animValue?: Animated.Value,
): void => {
  loopRef.current?.stop();
  loopRef.current = null;
  animValue?.stopAnimation();
  animValue?.setValue(0);
};

export function useBeaverBadgeAnimations(isOnlineMode: boolean) {
  const orbSpinPrimary = React.useRef(new Animated.Value(0)).current;
  const orbSpinSecondary = React.useRef(new Animated.Value(0)).current;
  const orbMorph = React.useRef(new Animated.Value(0)).current;
  const orbReveal = React.useRef(new Animated.Value(isOnlineMode ? 1 : 0)).current;
  const modeIconMorph = React.useRef(new Animated.Value(isOnlineMode ? 1 : 0)).current;
  const orbSpinPrimaryLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const orbSpinSecondaryLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const orbMorphLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);

  React.useEffect(() => {
    Animated.timing(orbReveal, {
      toValue: isOnlineMode ? 1 : 0,
      duration: isOnlineMode ? 300 : 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: isNative,
    }).start();

    if (isOnlineMode) {
      if (!orbSpinPrimaryLoopRef.current) {
        orbSpinPrimary.setValue(0);
        orbSpinPrimaryLoopRef.current = Animated.loop(
          Animated.timing(orbSpinPrimary, {
            toValue: 1,
            duration: 7000,
            easing: Easing.linear,
            useNativeDriver: isNative,
          }),
        );
        orbSpinPrimaryLoopRef.current.start();
      }
      if (!orbSpinSecondaryLoopRef.current) {
        orbSpinSecondary.setValue(0);
        orbSpinSecondaryLoopRef.current = Animated.loop(
          Animated.timing(orbSpinSecondary, {
            toValue: 1,
            duration: 9800,
            easing: Easing.linear,
            useNativeDriver: isNative,
          }),
        );
        orbSpinSecondaryLoopRef.current.start();
      }
      if (!orbMorphLoopRef.current) {
        orbMorph.setValue(0);
        orbMorphLoopRef.current = Animated.loop(
          Animated.sequence([
            Animated.timing(orbMorph, {
              toValue: 1,
              duration: 2400,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: isNative,
            }),
            Animated.timing(orbMorph, {
              toValue: 0,
              duration: 2400,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: isNative,
            }),
          ]),
        );
        orbMorphLoopRef.current.start();
      }
      return undefined;
    }

    clearAnimLoop(orbSpinPrimaryLoopRef, orbSpinPrimary);
    clearAnimLoop(orbSpinSecondaryLoopRef, orbSpinSecondary);
    clearAnimLoop(orbMorphLoopRef, orbMorph);
    return undefined;
  }, [isOnlineMode, orbMorph, orbReveal, orbSpinPrimary, orbSpinSecondary]);

  React.useEffect(() => {
    Animated.timing(modeIconMorph, {
      toValue: isOnlineMode ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: isNative,
    }).start();
  }, [isOnlineMode, modeIconMorph]);

  React.useEffect(
    () => () => {
      clearAnimLoop(orbSpinPrimaryLoopRef);
      clearAnimLoop(orbSpinSecondaryLoopRef);
      clearAnimLoop(orbMorphLoopRef);
    },
    [],
  );

  return { orbSpinPrimary, orbSpinSecondary, orbMorph, orbReveal, modeIconMorph };
}
