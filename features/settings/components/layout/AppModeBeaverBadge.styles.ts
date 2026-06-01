import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';
import { withAlpha } from '@/shared/theme/color';

export const createStyles = (size: number, imageSize: number, theme: AppTheme) =>
  StyleSheet.create({
    root: {
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ring: {
      width: size,
      height: size,
      borderRadius: size / 2,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    glassLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    glassShell: {
      width: size,
      height: size,
      borderRadius: size / 2,
      borderWidth: 1,
      borderColor: theme.navigation.tabBarBorder,
      backgroundColor: theme.navigation.tabBarBackground,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    glassInnerDecor: {
      width: '100%',
      height: '100%',
    },
    glassShellFallback: {
      backgroundColor: theme.navigation.tabBarFallbackBackground,
      borderColor: theme.navigation.tabBarFallbackBorder,
    },
    glassShellFallbackAndroid: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    androidGlassOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.navigation.tabBarAndroidOverlay,
      borderRadius: size / 2,
      borderWidth: 1,
      borderColor: theme.navigation.tabBarAndroidOverlayBorder,
    },
    androidBlurLayer: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: size / 2,
      overflow: 'hidden',
    },
    imageWrap: {
      width: imageSize,
      height: imageSize,
      borderRadius: imageSize / 2,
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      position: 'absolute',
    },
    imageLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    imageShadeWrap: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: imageSize / 2,
      overflow: 'hidden',
    },
    imageShade: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    orbAuraWrap: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
    },
    orbAuraPrimary: {
      position: 'absolute',
      width: size + 8,
      height: size + 8,
      borderRadius: (size + 8) / 2,
      overflow: 'hidden',
    },
    orbAuraSecondary: {
      position: 'absolute',
      width: size + 2,
      height: size + 2,
      borderRadius: (size + 2) / 2,
      overflow: 'hidden',
    },
    orbSoftRing: {
      position: 'absolute',
      width: size + 12,
      height: size + 12,
      borderRadius: (size + 12) / 2,
      borderWidth: 1,
      borderColor: withAlpha(theme.colors.info, 0.44),
      overflow: 'hidden',
    },
    orbGradient: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
  });
