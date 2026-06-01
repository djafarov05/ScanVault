import { forestPalette } from '../palettes/forest.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const forestTheme: AppTheme = {
  id: THEME_IDS.forest,
  colors: {
    background: forestPalette.base.black,
    backgroundSecondary: forestPalette.green[950],
    surface: forestPalette.alpha.white.a06,
    surfaceElevated: forestPalette.alpha.white.a10,
    card: forestPalette.alpha.white.a08,
    cardMuted: forestPalette.alpha.white.a04,

    primary: forestPalette.green[500],
    primaryPressed: forestPalette.green[700],
    accent: forestPalette.green[400],

    textPrimary: forestPalette.base.white,
    textSecondary: forestPalette.green[100],
    textMuted: forestPalette.alpha.green100.a72,
    textOnPrimary: forestPalette.base.black,
    totalCardAccentLabel: forestPalette.base.black,
    totalCardAccentAmount: forestPalette.base.black,

    border: forestPalette.alpha.white.a14,
    borderStrong: forestPalette.alpha.white.a20,

    success: forestPalette.status.success,
    warning: forestPalette.status.warning,
    danger: forestPalette.status.danger,
    info: forestPalette.status.info,

    overlay: forestPalette.alpha.black.a45,
    backdrop: forestPalette.alpha.black.a68,
    scrim: forestPalette.base.black,
    modalSheetBackground: forestPalette.alpha.black.a34,
    modalOverlaySoft: forestPalette.alpha.black.a32,
    calendarNavSurface: forestPalette.alpha.green500.a20,
    calendarRangeSurface: forestPalette.alpha.green500.a30,
    calendarSelectedText: forestPalette.base.white,
    calendarDisabledText: forestPalette.gray[500],

    iconPrimary: forestPalette.base.white,
    iconSecondary: forestPalette.gray[400],
    inputPlaceholder: forestPalette.alpha.white.a60,

    inputBackground: forestPalette.alpha.white.a10,
    inputBorder: forestPalette.alpha.green500.a30,
    inputBorderStrong: forestPalette.alpha.white.a20,

    destructiveSurface: forestPalette.alpha.red500.a12,
    destructiveBorder: forestPalette.alpha.red500.a45,
    successSurface: forestPalette.alpha.green500.a10,
    warningSurface: forestPalette.alpha.amber500.a20,
    codeBackground: forestPalette.base.white,
    codeForeground: forestPalette.base.black,
    codeBorder: forestPalette.alpha.gray900.a12,
    codeBackgroundMuted: forestPalette.gray[100],

    switchTrackOn: forestPalette.green[500],
    switchTrackOff: forestPalette.gray[700],
    switchThumb: forestPalette.base.white,
  },
  navigation: {
    sceneBackground: forestPalette.base.black,
    tabBarBlurTint: 'dark',
    tabBarBorder: forestPalette.alpha.green500.a30,
    tabBarBackground: forestPalette.alpha.black.a34,
    tabBarFallbackBackground: forestPalette.alpha.black.a68,
    tabBarFallbackBorder: forestPalette.alpha.white.a08,
    tabBarAndroidOverlay: forestPalette.alpha.black.a45,
    tabBarAndroidOverlayBorder: forestPalette.alpha.white.a06,
    tabBarItemActiveBackground: forestPalette.alpha.white.a14,
    tabBarItemInactive: forestPalette.gray[500],
    tabBarItemActive: forestPalette.green[500],
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'dark',
    analyticsTint: 'dark',
  },
  gradients: {
    screenBackground: [
      forestPalette.base.black,
      forestPalette.green[800],
      forestPalette.green[500],
    ],
    screenBackgroundSubtle: [forestPalette.base.black, forestPalette.green[800]],
    primaryButton: [forestPalette.green[500], forestPalette.green[400]],
    accentSurface: [forestPalette.alpha.green800.a60, forestPalette.alpha.green500.a40],
  },
  chart: {
    expense: [
      forestPalette.chart.emerald,
      forestPalette.chart.indigo,
      forestPalette.chart.magenta,
      forestPalette.chart.cyan,
      forestPalette.chart.orange,
      forestPalette.chart.blue,
      forestPalette.chart.amber,
      forestPalette.chart.lime,
      forestPalette.chart.purple,
      forestPalette.chart.coral,
    ],
  },
  effects: {
    totalCardAccent: {
      labelOpacity: 0.94,
      labelFontWeight: typography.titleMD.fontWeight,
      amountLetterSpacing: 0,
      amountFontWeight: typography.titleMD.fontWeight,
      amountShadowColor: 'transparent',
      amountShadowOffset: { width: 0, height: 0 },
      amountShadowRadius: 0,
    },
    glass: {
      surfaceIntensity: {
        android: 120,
        default: 80,
      },
      surfaceScrimOpacity: {
        android: 0.52,
        default: 0.42,
      },
      accentGradientColors: [forestPalette.alpha.green800.a60, forestPalette.alpha.green500.a40],
      accentGradientOpacity: 0.12,
      accentSheenColors: [forestPalette.alpha.white.a20, forestPalette.alpha.white.a06],
      accentSheenOpacity: 0.28,
      depthColors: ['transparent', 'transparent'],
      depthOpacity: 0,
      edgeBorderWidth: 0,
      edgeBorderColor: 'transparent',
      edgeBackgroundColor: 'transparent',
    },
  },
  spacing,
  radius,
  typography,
  motion,
  opacity,
};
