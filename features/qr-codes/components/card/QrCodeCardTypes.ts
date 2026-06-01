import type { MutableRefObject } from 'react';
import type { Animated } from 'react-native';
import type { Swipeable } from 'react-native-gesture-handler';
import type { AppTheme } from '@/shared/theme/types';
import type { createStyles } from './QrCodeCard.styles';

export type QrCodeCardStyles = ReturnType<typeof createStyles>;
export type QrCodeCardTheme = AppTheme;
export type QrCodeCardTranslate = (key: string) => string;
export type QrCodeCardSwipeDirection = 'left' | 'right';

export type QrCodeCardSwipeGesture = {
  dx: number;
  dy: number;
  durationMs: number;
  at: number;
};

export type QrCodeCardTouchPoint = {
  x: number;
  y: number;
  at: number;
};

export type QrCodeCardSwipeRefs = {
  swipeableRef: MutableRefObject<Swipeable | null>;
  quickActionOpacity: Animated.Value;
  swipeActionTranslateX: Animated.Value;
  isSwipeOpenRef: MutableRefObject<boolean>;
  isSwipeActionAnimatingRef: MutableRefObject<boolean>;
  hasPendingSwipeTranslateResetRef: MutableRefObject<boolean>;
  ignoreCardPressUntilRef: MutableRefObject<number>;
  armedSwipeDirectionRef: MutableRefObject<QrCodeCardSwipeDirection | null>;
  armedSwipeAtRef: MutableRefObject<number>;
  armedSwipeClosedAtRef: MutableRefObject<number>;
  hasClosedSinceArmedRef: MutableRefObject<boolean>;
  swipeGestureStartRef: MutableRefObject<QrCodeCardTouchPoint | null>;
  swipeGestureLastRef: MutableRefObject<QrCodeCardTouchPoint | null>;
  lastSwipeGestureRef: MutableRefObject<QrCodeCardSwipeGesture | null>;
};
