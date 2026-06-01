import React from 'react';
import type { Animated } from 'react-native';
import {
  SEGMENT_INNER_HORIZONTAL_PADDING,
  TAB_INDICATOR_BRIDGE_OFFSET,
  TAB_INDICATOR_CROSSFADE_MIDPOINT,
} from '../utils/tabBarConfig';

const setMeasuredWidth =
  (setWidth: React.Dispatch<React.SetStateAction<number>>) =>
  (event: { nativeEvent: { layout: { width: number } } }) => {
    const nextWidth = event.nativeEvent.layout.width;
    setWidth((currentWidth) =>
      Math.abs(currentWidth - nextWidth) < 0.5 ? currentWidth : nextWidth,
    );
  };

export function useTabBarIndicator({
  leftRouteCount,
  rightRouteCount,
  tabOrderProgress,
}: {
  leftRouteCount: number;
  rightRouteCount: number;
  tabOrderProgress: Animated.Value;
}) {
  const [leftSegmentWidth, setLeftSegmentWidth] = React.useState(0);
  const [rightSegmentWidth, setRightSegmentWidth] = React.useState(0);

  const leftTabWidth = React.useMemo(() => {
    if (leftRouteCount === 0) return 0;
    const innerWidth = Math.max(0, leftSegmentWidth - SEGMENT_INNER_HORIZONTAL_PADDING * 2);
    return innerWidth / leftRouteCount;
  }, [leftRouteCount, leftSegmentWidth]);

  const rightTabWidth = React.useMemo(() => {
    if (rightRouteCount === 0) return 0;
    const innerWidth = Math.max(0, rightSegmentWidth - SEGMENT_INNER_HORIZONTAL_PADDING * 2);
    return innerWidth / rightRouteCount;
  }, [rightRouteCount, rightSegmentWidth]);

  const rightBridgeStart = React.useMemo(
    () => -Math.max(0, rightTabWidth + TAB_INDICATOR_BRIDGE_OFFSET),
    [rightTabWidth],
  );
  const leftBridgeEnd = React.useMemo(
    () => Math.max(0, leftTabWidth + TAB_INDICATOR_BRIDGE_OFFSET),
    [leftTabWidth],
  );
  const leftIndicatorTranslate = React.useMemo(
    () =>
      tabOrderProgress.interpolate({
        inputRange: [0, 1, 2, 3],
        outputRange: [0, leftTabWidth, leftBridgeEnd, leftBridgeEnd],
        extrapolate: 'clamp',
      }),
    [leftBridgeEnd, leftTabWidth, tabOrderProgress],
  );
  const rightIndicatorTranslate = React.useMemo(
    () =>
      tabOrderProgress.interpolate({
        inputRange: [0, 1, 2, 3],
        outputRange: [rightBridgeStart, rightBridgeStart, 0, rightTabWidth],
        extrapolate: 'clamp',
      }),
    [rightBridgeStart, rightTabWidth, tabOrderProgress],
  );
  const leftIndicatorOpacity = React.useMemo(
    () =>
      tabOrderProgress.interpolate({
        inputRange: [0, 1, TAB_INDICATOR_CROSSFADE_MIDPOINT, 2, 3],
        outputRange: [1, 1, 0.55, 0, 0],
        extrapolate: 'clamp',
      }),
    [tabOrderProgress],
  );
  const rightIndicatorOpacity = React.useMemo(
    () =>
      tabOrderProgress.interpolate({
        inputRange: [0, 1, TAB_INDICATOR_CROSSFADE_MIDPOINT, 2, 3],
        outputRange: [0, 0, 0.55, 1, 1],
        extrapolate: 'clamp',
      }),
    [tabOrderProgress],
  );

  return {
    handleLeftSegmentLayout: React.useMemo(() => setMeasuredWidth(setLeftSegmentWidth), []),
    handleRightSegmentLayout: React.useMemo(() => setMeasuredWidth(setRightSegmentWidth), []),
    leftIndicatorOpacity,
    leftIndicatorTranslate,
    leftTabWidth,
    rightIndicatorOpacity,
    rightIndicatorTranslate,
    rightTabWidth,
  };
}
