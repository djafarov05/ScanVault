import React from 'react';
import { Animated, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { AppTheme } from '@/shared/theme/types';
import type { TabBarStyles } from '../TabBar.styles';
import type { TabBarRoute } from '../hooks/useTabBarRoutes';
import { TabBarItem } from './TabBarItem';
import { TabSegmentSurface } from './TabBarSurface';

type TabBarSegmentProps = {
  descriptors: BottomTabBarProps['descriptors'];
  indicatorOpacity: Animated.AnimatedInterpolation<number>;
  indicatorTranslate: Animated.AnimatedInterpolation<number>;
  navigation: BottomTabBarProps['navigation'];
  onLayout: (event: { nativeEvent: { layout: { width: number } } }) => void;
  routes: TabBarRoute[];
  state: BottomTabBarProps['state'];
  styles: TabBarStyles;
  supportsBlur: boolean;
  tabWidth: number;
  theme: AppTheme;
};

export function TabBarSegment({
  descriptors,
  indicatorOpacity,
  indicatorTranslate,
  navigation,
  onLayout,
  routes,
  state,
  styles,
  supportsBlur,
  tabWidth,
  theme,
}: TabBarSegmentProps) {
  return (
    <View style={styles.segmentShell}>
      <TabSegmentSurface styles={styles} supportsBlur={supportsBlur} theme={theme}>
        <View style={styles.segmentInner} onLayout={onLayout}>
          {tabWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.segmentActivePill,
                {
                  width: tabWidth,
                  opacity: indicatorOpacity,
                  transform: [{ translateX: indicatorTranslate }],
                },
              ]}
            />
          ) : null}
          {routes.map((route) => (
            <TabBarItem
              key={route.key}
              descriptors={descriptors}
              navigation={navigation}
              route={route}
              state={state}
              styles={styles}
              theme={theme}
            />
          ))}
        </View>
      </TabSegmentSurface>
    </View>
  );
}
