import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';
import type { TabBarStyles } from '../TabBar.styles';
import { TabBarCenterModeBadge } from './TabBarCenterModeBadge';
import { TabBarCenterModeImage } from './TabBarCenterModeImage';
import { TabBarCenterOrbAura } from './TabBarCenterOrbAura';
import { CenterGlassSurface } from './TabBarSurface';

type TabBarCenterActionProps = {
  centerScale: Animated.Value;
  isCenterHovered: boolean;
  isOnlineMode: boolean;
  loaderReveal: Animated.Value;
  loaderSpin: Animated.Value;
  modeIconMorph: Animated.Value;
  orbMorph: Animated.Value;
  orbReveal: Animated.Value;
  orbSpinPrimary: Animated.Value;
  orbSpinSecondary: Animated.Value;
  setIsCenterHovered: (value: boolean) => void;
  styles: TabBarStyles;
  supportsBlur: boolean;
  theme: AppTheme;
  t: (key: string, options?: Record<string, unknown>) => string;
  onPress: () => void;
  onPressIn: () => void;
  onPressOut: () => void;
};

export function TabBarCenterAction({
  centerScale,
  isCenterHovered,
  isOnlineMode,
  loaderReveal,
  loaderSpin,
  modeIconMorph,
  onPress,
  onPressIn,
  onPressOut,
  orbMorph,
  orbReveal,
  orbSpinPrimary,
  orbSpinSecondary,
  setIsCenterHovered,
  styles,
  supportsBlur,
  t,
  theme,
}: TabBarCenterActionProps) {
  return (
    <Animated.View style={[styles.centerActionWrapper, { transform: [{ scale: centerScale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('tabs.qrManager')}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onHoverIn={() => setIsCenterHovered(true)}
        onHoverOut={() => setIsCenterHovered(false)}
        style={({ pressed }) => [
          styles.centerActionPressable,
          isCenterHovered ? styles.centerActionHovered : null,
          pressed ? styles.centerActionPressed : null,
          !isOnlineMode ? styles.centerActionOffline : null,
        ]}
      >
        <View style={styles.centerActionRing}>
          <View style={styles.centerGlassLayer} pointerEvents="none">
            <CenterGlassSurface styles={styles} supportsBlur={supportsBlur} theme={theme}>
              <View style={styles.centerGlassInnerDecor} />
            </CenterGlassSurface>
          </View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.centerLoaderTrack,
              {
                opacity: loaderReveal.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.4],
                }),
              },
            ]}
          />
          <Animated.View
            pointerEvents="none"
            style={[
              styles.centerLoaderArc,
              {
                opacity: loaderReveal,
                transform: [
                  {
                    rotate: loaderSpin.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          />

          {isOnlineMode ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.centerOrbAuraWrap,
                {
                  opacity: orbReveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                  }),
                  transform: [
                    {
                      scale: orbMorph.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.92, 1.06],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TabBarCenterOrbAura
                kind="primary"
                orbMorph={orbMorph}
                orbSpinPrimary={orbSpinPrimary}
                orbSpinSecondary={orbSpinSecondary}
                styles={styles}
                theme={theme}
              />
              <TabBarCenterOrbAura
                kind="secondary"
                orbMorph={orbMorph}
                orbSpinPrimary={orbSpinPrimary}
                orbSpinSecondary={orbSpinSecondary}
                styles={styles}
                theme={theme}
              />
              <TabBarCenterOrbAura
                kind="ring"
                orbMorph={orbMorph}
                orbSpinPrimary={orbSpinPrimary}
                orbSpinSecondary={orbSpinSecondary}
                styles={styles}
                theme={theme}
              />
            </Animated.View>
          ) : null}

          <TabBarCenterModeImage modeIconMorph={modeIconMorph} styles={styles} theme={theme} />
          <TabBarCenterModeBadge modeIconMorph={modeIconMorph} styles={styles} theme={theme} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
