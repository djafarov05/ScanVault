import type { Animated, StyleProp, ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

export type GlassSurfaceProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  scrimOpacity?: number;
  tint?: 'light' | 'dark' | 'default';
};

export type GlassOverlayProps = {
  children?: ReactNode;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  scrimOpacity?: number;
  style?: StyleProp<ViewStyle>;
  visible?: boolean;
  duration?: number;
  progress?: Animated.Value | Animated.AnimatedInterpolation<number>;
};
