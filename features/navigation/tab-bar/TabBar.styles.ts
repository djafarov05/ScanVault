import { Platform, StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';
import { withAlpha } from '@/shared/theme/color';
import {
  CENTER_ACTION_SIZE,
  SEGMENT_INNER_HORIZONTAL_PADDING,
  SEGMENT_INNER_VERTICAL_PADDING,
} from './utils/tabBarConfig';

export const createTabBarStyles = (theme: AppTheme) =>
  StyleSheet.create({
    tabBarContainer: {
      position: 'absolute',
      bottom: 20,
      left: 6,
      right: 6,
      overflow: 'visible',
      zIndex: 50,
      ...Platform.select({
        ios: {},
        android: {
          elevation: 10,
        },
      }),
    },
    tabBarRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: 2,
    },
    segmentShell: {
      flex: 1,
      minWidth: 0,
    },
    segmentBar: {
      borderRadius: 30,
      borderWidth: 1,
      borderColor: theme.navigation.tabBarBorder,
      backgroundColor: theme.navigation.tabBarBackground,
      overflow: 'hidden',
    },
    segmentBarFallback: {
      backgroundColor: theme.navigation.tabBarFallbackBackground,
      borderColor: theme.navigation.tabBarFallbackBorder,
    },
    segmentBarFallbackAndroid: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    androidGlassOverlay: {
      ...Platform.select({
        android: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: theme.navigation.tabBarAndroidOverlay,
          borderRadius: 30,
          borderWidth: 1,
          borderColor: theme.navigation.tabBarAndroidOverlayBorder,
        },
        default: {},
      }),
    },
    androidBlurLayer: {
      ...Platform.select({
        android: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: 30,
          overflow: 'hidden',
        },
        default: {},
      }),
    },
    segmentInner: {
      position: 'relative',
      flexDirection: 'row',
      alignItems: 'stretch',
      paddingTop: SEGMENT_INNER_VERTICAL_PADDING,
      paddingBottom: SEGMENT_INNER_VERTICAL_PADDING,
      paddingHorizontal: SEGMENT_INNER_HORIZONTAL_PADDING,
    },
    segmentActivePill: {
      position: 'absolute',
      left: SEGMENT_INNER_HORIZONTAL_PADDING,
      top: SEGMENT_INNER_VERTICAL_PADDING,
      bottom: SEGMENT_INNER_VERTICAL_PADDING,
      borderRadius: 20,
      backgroundColor: theme.navigation.tabBarItemActiveBackground,
    },
    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 2,
      borderRadius: 20,
      minWidth: 0,
      zIndex: 1,
    },
    tabItemPressed: {
      opacity: 0.84,
    },
    tabLabel: {
      fontSize: 8.5,
      fontWeight: '600' as const,
      lineHeight: 10,
      marginTop: 4,
      textAlign: 'center',
    },
    centerActionWrapper: {
      width: CENTER_ACTION_SIZE,
      height: CENTER_ACTION_SIZE,
      marginBottom: 2,
    },
    centerActionPressable: {
      flex: 1,
      borderRadius: CENTER_ACTION_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000000',
      shadowOpacity: 0.24,
      shadowRadius: 11,
      shadowOffset: { width: 0, height: 6 },
      ...Platform.select({
        android: {
          elevation: 10,
        },
        default: {},
      }),
    },
    centerActionHovered: {
      shadowOpacity: 0.36,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 8 },
    },
    centerActionPressed: {
      shadowOpacity: 0.2,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
    centerActionOffline: {
      shadowOpacity: 0.14,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
    },
    centerActionRing: {
      width: CENTER_ACTION_SIZE,
      height: CENTER_ACTION_SIZE,
      borderRadius: CENTER_ACTION_SIZE / 2,
      backgroundColor: 'transparent',
      borderWidth: 0,
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerGlassLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    centerGlassShell: {
      width: CENTER_ACTION_SIZE,
      height: CENTER_ACTION_SIZE,
      borderRadius: CENTER_ACTION_SIZE / 2,
      borderWidth: 1,
      borderColor: theme.navigation.tabBarBorder,
      backgroundColor: theme.navigation.tabBarBackground,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerGlassInnerDecor: {
      flex: 1,
      width: '100%',
    },
    centerGlassShellFallback: {
      backgroundColor: theme.navigation.tabBarFallbackBackground,
      borderColor: theme.navigation.tabBarFallbackBorder,
    },
    centerGlassShellFallbackAndroid: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    centerAndroidGlassOverlay: {
      ...Platform.select({
        android: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: theme.navigation.tabBarAndroidOverlay,
          borderRadius: CENTER_ACTION_SIZE / 2,
          borderWidth: 1,
          borderColor: theme.navigation.tabBarAndroidOverlayBorder,
        },
        default: {},
      }),
    },
    centerAndroidBlurLayer: {
      ...Platform.select({
        android: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: CENTER_ACTION_SIZE / 2,
          overflow: 'hidden',
        },
        default: {},
      }),
    },
    centerImageWrap: {
      width: CENTER_ACTION_SIZE - 18,
      height: CENTER_ACTION_SIZE - 18,
      borderRadius: (CENTER_ACTION_SIZE - 18) / 2,
      position: 'absolute',
      top: 9,
      left: 9,
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
    },
    centerActionImage: {
      width: '100%',
      height: '100%',
    },
    centerActionImageLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    centerImageShadeWrap: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: (CENTER_ACTION_SIZE - 18) / 2,
      overflow: 'hidden',
    },
    centerImageShade: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    centerLoaderTrack: {
      position: 'absolute',
      width: CENTER_ACTION_SIZE - 10,
      height: CENTER_ACTION_SIZE - 10,
      borderRadius: (CENTER_ACTION_SIZE - 10) / 2,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    centerLoaderArc: {
      position: 'absolute',
      width: CENTER_ACTION_SIZE - 10,
      height: CENTER_ACTION_SIZE - 10,
      borderRadius: (CENTER_ACTION_SIZE - 10) / 2,
      borderWidth: 2.5,
      borderColor: 'transparent',
      borderTopColor: theme.colors.primary,
      borderRightColor: theme.colors.primaryPressed,
    },
    centerOrbAuraWrap: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerOrbAuraPrimary: {
      position: 'absolute',
      width: CENTER_ACTION_SIZE + 8,
      height: CENTER_ACTION_SIZE + 8,
      borderRadius: (CENTER_ACTION_SIZE + 8) / 2,
      overflow: 'hidden',
    },
    centerOrbAuraSecondary: {
      position: 'absolute',
      width: CENTER_ACTION_SIZE + 2,
      height: CENTER_ACTION_SIZE + 2,
      borderRadius: (CENTER_ACTION_SIZE + 2) / 2,
      overflow: 'hidden',
    },
    centerOrbGradient: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    centerOrbSoftRing: {
      position: 'absolute',
      width: CENTER_ACTION_SIZE + 12,
      height: CENTER_ACTION_SIZE + 12,
      borderRadius: (CENTER_ACTION_SIZE + 12) / 2,
      borderWidth: 1,
      borderColor: withAlpha(theme.colors.info, 0.44),
      overflow: 'hidden',
    },
    centerActionBadgeFrame: {
      position: 'absolute',
      right: 4,
      bottom: 4,
      width: 24,
      height: 24,
    },
    centerActionBadge: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000000',
      shadowOpacity: 0.2,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      ...Platform.select({
        android: {
          elevation: 4,
        },
        default: {},
      }),
    },
    centerActionBadgeOnline: {
      backgroundColor: theme.colors.primary,
    },
    centerActionBadgeOffline: {
      backgroundColor: theme.colors.textMuted,
    },
    pointerEventsNone: {
      pointerEvents: 'none',
    },
    pointerEventsAuto: {
      pointerEvents: 'auto',
    },
  });

export type TabBarStyles = ReturnType<typeof createTabBarStyles>;
