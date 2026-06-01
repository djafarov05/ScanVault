import React from 'react';
import { Animated, Easing } from 'react-native';
import { isAndroid, isNative } from '@/shared/utils/Platform';

const MODAL_ENTRANCE_DURATION_MS = 120;
const MODAL_ENTRANCE_INITIAL_SCALE = 0.985;

type ModalEntranceProps = {
  children: React.ReactNode;
};

export function ModalEntrance({ children }: ModalEntranceProps) {
  const progress = React.useRef(new Animated.Value(isAndroid ? 0 : 1)).current;

  React.useEffect(() => {
    if (!isAndroid) {
      progress.setValue(1);
      return;
    }

    progress.stopAnimation();
    progress.setValue(0);
    const frame = requestAnimationFrame(() => {
      Animated.timing(progress, {
        toValue: 1,
        duration: MODAL_ENTRANCE_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: isNative,
      }).start();
    });

    return () => {
      cancelAnimationFrame(frame);
      progress.stopAnimation();
    };
  }, [progress]);

  if (!isAndroid) {
    return <>{children}</>;
  }

  return (
    <Animated.View
      style={{
        width: '100%',
        opacity: progress,
        transform: [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [MODAL_ENTRANCE_INITIAL_SCALE, 1],
              extrapolate: 'clamp',
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
