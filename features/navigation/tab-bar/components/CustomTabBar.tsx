import React from 'react';
import { Animated, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { isWeb } from '@/shared/utils/Platform';
import { useCustomTabBarController } from '../hooks/useCustomTabBarController';
import { TabBarCenterAction } from './TabBarCenterAction';
import { TabBarSegment } from './TabBarSegment';

export function CustomTabBar(props: BottomTabBarProps) {
  const controller = useCustomTabBarController(props);
  const {
    centerScale,
    currentRoute,
    descriptors,
    handleLeftSegmentLayout,
    handleRightSegmentLayout,
    isCenterHovered,
    isHidden,
    isOnlineMode,
    leftIndicatorOpacity,
    leftIndicatorTranslate,
    leftTabWidth,
    loaderReveal,
    loaderSpin,
    modeIconMorph,
    navigation,
    opacity,
    orderedLeftRoutes,
    orderedRightRoutes,
    orbMorph,
    orbReveal,
    orbSpinPrimary,
    orbSpinSecondary,
    pressCenterIn,
    pressCenterOut,
    rightIndicatorOpacity,
    rightIndicatorTranslate,
    rightTabWidth,
    setIsCenterHovered,
    styles,
    supportsBlur,
    t,
    theme,
    translateY,
    triggerCenterAction,
  } = controller;

  if (currentRoute && isHidden && isWeb) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.tabBarContainer,
        {
          transform: [{ translateY }],
          opacity,
        },
        isHidden ? styles.pointerEventsNone : styles.pointerEventsAuto,
      ]}
    >
      <View style={styles.tabBarRow}>
        <TabBarSegment
          descriptors={descriptors}
          indicatorOpacity={leftIndicatorOpacity}
          indicatorTranslate={leftIndicatorTranslate}
          navigation={navigation}
          onLayout={handleLeftSegmentLayout}
          routes={orderedLeftRoutes}
          state={props.state}
          styles={styles}
          supportsBlur={supportsBlur}
          tabWidth={leftTabWidth}
          theme={theme}
        />

        <TabBarCenterAction
          centerScale={centerScale}
          isCenterHovered={isCenterHovered}
          isOnlineMode={isOnlineMode}
          loaderReveal={loaderReveal}
          loaderSpin={loaderSpin}
          modeIconMorph={modeIconMorph}
          onPress={() => {
            void triggerCenterAction();
          }}
          onPressIn={pressCenterIn}
          onPressOut={pressCenterOut}
          orbMorph={orbMorph}
          orbReveal={orbReveal}
          orbSpinPrimary={orbSpinPrimary}
          orbSpinSecondary={orbSpinSecondary}
          setIsCenterHovered={setIsCenterHovered}
          styles={styles}
          supportsBlur={supportsBlur}
          t={t}
          theme={theme}
        />

        <TabBarSegment
          descriptors={descriptors}
          indicatorOpacity={rightIndicatorOpacity}
          indicatorTranslate={rightIndicatorTranslate}
          navigation={navigation}
          onLayout={handleRightSegmentLayout}
          routes={orderedRightRoutes}
          state={props.state}
          styles={styles}
          supportsBlur={supportsBlur}
          tabWidth={rightTabWidth}
          theme={theme}
        />
      </View>
    </Animated.View>
  );
}
