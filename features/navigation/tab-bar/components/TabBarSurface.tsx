import React from 'react';
import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import { isAndroid } from '@/shared/utils/Platform';
import type { AppTheme } from '@/shared/theme/types';
import type { TabBarStyles } from '../TabBar.styles';
import { TAB_BAR_ANDROID_BLUR_INTENSITY, TAB_BAR_BLUR_INTENSITY } from '../utils/tabBarConfig';

type SurfaceProps = {
  children: React.ReactNode;
  styles: TabBarStyles;
  supportsBlur: boolean;
  theme: AppTheme;
};

export function TabSegmentSurface({ children, styles, supportsBlur, theme }: SurfaceProps) {
  if (supportsBlur) {
    return (
      <BlurView
        intensity={TAB_BAR_BLUR_INTENSITY}
        tint={theme.navigation.tabBarBlurTint}
        style={styles.segmentBar}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.segmentBar,
        styles.segmentBarFallback,
        isAndroid ? styles.segmentBarFallbackAndroid : null,
      ]}
    >
      {isAndroid ? (
        <BlurView
          intensity={TAB_BAR_ANDROID_BLUR_INTENSITY}
          tint="default"
          style={[styles.androidBlurLayer, styles.pointerEventsNone]}
          experimentalBlurMethod="dimezisBlurView"
        />
      ) : null}
      <View style={[styles.androidGlassOverlay, styles.pointerEventsNone]} />
      {children}
    </View>
  );
}

export function CenterGlassSurface({ children, styles, supportsBlur, theme }: SurfaceProps) {
  if (supportsBlur) {
    return (
      <BlurView
        intensity={TAB_BAR_BLUR_INTENSITY}
        tint={theme.navigation.tabBarBlurTint}
        style={styles.centerGlassShell}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.centerGlassShell,
        styles.centerGlassShellFallback,
        isAndroid ? styles.centerGlassShellFallbackAndroid : null,
      ]}
    >
      {isAndroid ? (
        <BlurView
          intensity={TAB_BAR_ANDROID_BLUR_INTENSITY}
          tint="default"
          style={[styles.centerAndroidBlurLayer, styles.pointerEventsNone]}
          experimentalBlurMethod="dimezisBlurView"
        />
      ) : null}
      <View style={[styles.centerAndroidGlassOverlay, styles.pointerEventsNone]} />
      {children}
    </View>
  );
}
