import { midnightPalette } from '../palettes/midnight.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const midnightTheme: AppTheme = {
  id: THEME_IDS.midnight,
  colors: {
    background: midnightPalette.base.black,
    backgroundSecondary: midnightPalette.slate[950],
    surface: midnightPalette.alpha.white.a05,
    surfaceElevated: midnightPalette.alpha.white.a09,
    card: midnightPalette.alpha.white.a07,
    cardMuted: midnightPalette.alpha.white.a03,

    primary: midnightPalette.violet[500],
    primaryPressed: midnightPalette.violet[600],
    accent: midnightPalette.cyan[400],

    textPrimary: midnightPalette.base.white,
    textSecondary: midnightPalette.slate[200],
    textMuted: midnightPalette.alpha.slate200.a72,
    textOnPrimary: midnightPalette.base.white,
    totalCardAccentLabel: midnightPalette.base.white,
    totalCardAccentAmount: midnightPalette.base.white,

    border: midnightPalette.alpha.white.a12,
    borderStrong: midnightPalette.alpha.white.a20,

    success: midnightPalette.status.success,
    warning: midnightPalette.status.warning,
    danger: midnightPalette.status.danger,
    info: midnightPalette.status.info,

    overlay: midnightPalette.alpha.black.a48,
    backdrop: midnightPalette.alpha.black.a62,
    scrim: midnightPalette.base.black,
    modalSheetBackground: midnightPalette.alpha.slate975.a34,
    modalOverlaySoft: midnightPalette.alpha.slate975.a30,
    calendarNavSurface: midnightPalette.alpha.violet500.a18,
    calendarRangeSurface: midnightPalette.alpha.violet500.a24,
    calendarSelectedText: midnightPalette.base.white,
    calendarDisabledText: midnightPalette.gray[500],

    iconPrimary: midnightPalette.base.white,
    iconSecondary: midnightPalette.slate[200],
    inputPlaceholder: midnightPalette.alpha.white.a60,

    inputBackground: midnightPalette.alpha.white.a10,
    inputBorder: midnightPalette.alpha.violet500.a30,
    inputBorderStrong: midnightPalette.alpha.white.a20,

    destructiveSurface: midnightPalette.alpha.red500.a12,
    destructiveBorder: midnightPalette.alpha.red500.a45,
    successSurface: midnightPalette.alpha.violet500.a18,
    warningSurface: midnightPalette.alpha.amber500.a20,
    codeBackground: midnightPalette.base.white,
    codeForeground: midnightPalette.base.black,
    codeBorder: midnightPalette.alpha.slate950.a24,
    codeBackgroundMuted: midnightPalette.slate[200],

    switchTrackOn: midnightPalette.violet[500],
    switchTrackOff: midnightPalette.gray[500],
    switchThumb: midnightPalette.base.white,
  },
  navigation: {
    sceneBackground: midnightPalette.base.black,
    tabBarBlurTint: 'dark',
    tabBarBorder: midnightPalette.alpha.violet500.a24,
    tabBarBackground: midnightPalette.alpha.slate975.a30,
    tabBarFallbackBackground: midnightPalette.alpha.black.a62,
    tabBarFallbackBorder: midnightPalette.alpha.white.a12,
    tabBarAndroidOverlay: midnightPalette.alpha.black.a48,
    tabBarAndroidOverlayBorder: midnightPalette.alpha.white.a07,
    tabBarItemActiveBackground: midnightPalette.alpha.white.a10,
    tabBarItemInactive: midnightPalette.slate[300],
    tabBarItemActive: midnightPalette.violet[500],
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'dark',
    analyticsTint: 'dark',
  },
  gradients: {
    screenBackground: [
      midnightPalette.base.black,
      midnightPalette.slate[900],
      midnightPalette.slate[800],
    ],
    screenBackgroundSubtle: [midnightPalette.base.black, midnightPalette.slate[800]],
    primaryButton: [midnightPalette.violet[600], midnightPalette.violet[500]],
    accentSurface: [midnightPalette.alpha.blue500.a35, midnightPalette.alpha.cyan400.a25],
  },
  chart: {
    expense: [
      midnightPalette.chart.emerald,
      midnightPalette.chart.indigo,
      midnightPalette.chart.magenta,
      midnightPalette.chart.cyan,
      midnightPalette.chart.orange,
      midnightPalette.chart.blue,
      midnightPalette.chart.amber,
      midnightPalette.chart.lime,
      midnightPalette.chart.purple,
      midnightPalette.chart.coral,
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
      accentGradientColors: [midnightPalette.alpha.blue500.a35, midnightPalette.alpha.cyan400.a25],
      accentGradientOpacity: 0.12,
      accentSheenColors: [midnightPalette.alpha.white.a20, midnightPalette.alpha.white.a05],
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
