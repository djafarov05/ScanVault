import React, { useMemo } from 'react';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/components/GlassSurface.styles';
import type { GlassSurfaceProps } from '@/shared/types/Glass';
import { isAndroid, isWeb } from '@/shared/utils/Platform';
import { GLASS_ACCENT_THEME_IDS, LIGHT_SURFACE_THEME_IDS } from '@/shared/constants/Themes';

export function GlassSurface({
  children,
  style,
  intensity,
  scrimOpacity,
  tint,
}: GlassSurfaceProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isLightTheme = LIGHT_SURFACE_THEME_IDS.includes(theme.id);
  const hasAccentGlassOverlay = GLASS_ACCENT_THEME_IDS.includes(theme.id);
  const resolvedAccentGradientColors = theme.effects.glass.accentGradientColors;
  const resolvedTint = tint ?? theme.blur.surfaceTint;
  const resolvedIntensity =
    intensity ??
    (isAndroid
      ? theme.effects.glass.surfaceIntensity.android
      : theme.effects.glass.surfaceIntensity.default);
  const resolvedScrimOpacity =
    scrimOpacity ??
    (isAndroid
      ? theme.effects.glass.surfaceScrimOpacity.android
      : theme.effects.glass.surfaceScrimOpacity.default);

  return (
    <View style={[styles.container, style]}>
      <BlurView
        intensity={resolvedIntensity}
        tint={resolvedTint}
        style={[
          styles.blurLayer,
          styles.pointerEventsNone,
          isWeb ? (styles.webBackdropBlur as unknown as ViewStyle) : null,
        ]}
        {...(isAndroid ? { experimentalBlurMethod: 'dimezisBlurView' as const } : {})}
      />
      {isLightTheme ? (
        <View
          style={[
            styles.scrim,
            styles.pointerEventsNone,
            { backgroundColor: theme.colors.modalSheetBackground },
          ]}
        />
      ) : null}
      {hasAccentGlassOverlay ? (
        <>
          <LinearGradient
            colors={resolvedAccentGradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.accentGradientLayer, styles.pointerEventsNone]}
          />
          <LinearGradient
            colors={theme.effects.glass.accentSheenColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.accentSheenLayer, styles.pointerEventsNone]}
          />
          <LinearGradient
            colors={theme.effects.glass.depthColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[styles.depthLayer, styles.pointerEventsNone]}
          />
          <View style={[styles.glassEdgeLayer, styles.pointerEventsNone]} />
        </>
      ) : null}
      <View
        style={[
          styles.scrim,
          styles.pointerEventsNone,
          { backgroundColor: theme.colors.scrim },
          { opacity: resolvedScrimOpacity },
        ]}
      />
      {children}
    </View>
  );
}
