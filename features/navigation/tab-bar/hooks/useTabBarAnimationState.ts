import React from 'react';
import { Animated, Easing } from 'react-native';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import { isNative } from '@/shared/utils/Platform';

const startLoop = (
  ref: React.MutableRefObject<Animated.CompositeAnimation | null>,
  value: Animated.Value,
  animation: Animated.CompositeAnimation,
) => {
  if (ref.current) {
    return;
  }
  value.setValue(0);
  ref.current = Animated.loop(animation);
  ref.current.start();
};

const stopLoop = (
  ref: React.MutableRefObject<Animated.CompositeAnimation | null>,
  value: Animated.Value,
) => {
  ref.current?.stop();
  ref.current = null;
  value.stopAnimation();
  value.setValue(0);
};

export function useTabBarAnimationState({
  activeOrderIndex,
  appMode,
  isHidden,
  shouldShowAssistantLoader,
}: {
  activeOrderIndex: number;
  appMode: AppMode;
  isHidden: boolean;
  shouldShowAssistantLoader: boolean;
}) {
  const translateY = React.useRef(new Animated.Value(18)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;
  const centerScale = React.useRef(new Animated.Value(0.96)).current;
  const orbSpinPrimary = React.useRef(new Animated.Value(0)).current;
  const orbSpinSecondary = React.useRef(new Animated.Value(0)).current;
  const orbMorph = React.useRef(new Animated.Value(0)).current;
  const orbReveal = React.useRef(new Animated.Value(appMode === APP_MODES.online ? 1 : 0)).current;
  const loaderReveal = React.useRef(new Animated.Value(0)).current;
  const loaderSpin = React.useRef(new Animated.Value(0)).current;
  const modeIconMorph = React.useRef(
    new Animated.Value(appMode === APP_MODES.online ? 1 : 0),
  ).current;
  const tabOrderProgress = React.useRef(new Animated.Value(activeOrderIndex)).current;
  const loaderSpinLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const orbSpinPrimaryLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const orbSpinSecondaryLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const orbMorphLoopRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const isOnlineMode = appMode === APP_MODES.online;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: isHidden ? 120 : 0,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: isNative,
      }),
      Animated.timing(opacity, {
        toValue: isHidden ? 0 : 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: isNative,
      }),
    ]).start();
  }, [isHidden, opacity, translateY]);

  React.useEffect(() => {
    Animated.spring(centerScale, {
      toValue: 1,
      damping: 18,
      stiffness: 170,
      mass: 0.9,
      useNativeDriver: isNative,
    }).start();
  }, [centerScale]);

  React.useEffect(() => {
    Animated.timing(orbReveal, {
      toValue: isOnlineMode ? 1 : 0,
      duration: isOnlineMode ? 300 : 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: isNative,
    }).start();

    if (!isOnlineMode) {
      stopLoop(orbSpinPrimaryLoopRef, orbSpinPrimary);
      stopLoop(orbSpinSecondaryLoopRef, orbSpinSecondary);
      stopLoop(orbMorphLoopRef, orbMorph);
      return undefined;
    }

    startLoop(
      orbSpinPrimaryLoopRef,
      orbSpinPrimary,
      Animated.timing(orbSpinPrimary, {
        toValue: 1,
        duration: 7000,
        easing: Easing.linear,
        useNativeDriver: isNative,
      }),
    );
    startLoop(
      orbSpinSecondaryLoopRef,
      orbSpinSecondary,
      Animated.timing(orbSpinSecondary, {
        toValue: 1,
        duration: 9800,
        easing: Easing.linear,
        useNativeDriver: isNative,
      }),
    );
    startLoop(
      orbMorphLoopRef,
      orbMorph,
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

  React.useEffect(() => {
    Animated.timing(loaderReveal, {
      toValue: shouldShowAssistantLoader ? 1 : 0,
      duration: shouldShowAssistantLoader ? 220 : 240,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: isNative,
    }).start();

    if (!shouldShowAssistantLoader) {
      stopLoop(loaderSpinLoopRef, loaderSpin);
      return undefined;
    }

    startLoop(
      loaderSpinLoopRef,
      loaderSpin,
      Animated.timing(loaderSpin, {
        toValue: 1,
        duration: 1300,
        easing: Easing.linear,
        useNativeDriver: isNative,
      }),
    );
    return undefined;
  }, [loaderReveal, loaderSpin, shouldShowAssistantLoader]);

  React.useEffect(() => {
    Animated.spring(tabOrderProgress, {
      toValue: activeOrderIndex,
      damping: 20,
      stiffness: 240,
      mass: 0.95,
      useNativeDriver: isNative,
    }).start();
  }, [activeOrderIndex, tabOrderProgress]);

  React.useEffect(
    () => () => {
      loaderSpinLoopRef.current?.stop();
      orbSpinPrimaryLoopRef.current?.stop();
      orbSpinSecondaryLoopRef.current?.stop();
      orbMorphLoopRef.current?.stop();
    },
    [],
  );

  const pressCenterIn = React.useCallback(() => {
    Animated.spring(centerScale, {
      toValue: 0.95,
      damping: 16,
      stiffness: 280,
      mass: 0.9,
      useNativeDriver: isNative,
    }).start();
  }, [centerScale]);

  const pressCenterOut = React.useCallback(() => {
    Animated.spring(centerScale, {
      toValue: 1,
      damping: 17,
      stiffness: 260,
      mass: 0.9,
      useNativeDriver: isNative,
    }).start();
  }, [centerScale]);

  return {
    centerScale,
    loaderReveal,
    loaderSpin,
    modeIconMorph,
    opacity,
    orbMorph,
    orbReveal,
    orbSpinPrimary,
    orbSpinSecondary,
    pressCenterIn,
    pressCenterOut,
    tabOrderProgress,
    translateY,
  };
}
