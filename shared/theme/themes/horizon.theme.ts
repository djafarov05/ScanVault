import { horizonPalette } from '../palettes/horizon.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const horizonTheme: AppTheme = {
  id: THEME_IDS.horizon,
  colors: {
    background: horizonPalette.base.white,
    backgroundSecondary: horizonPalette.slate[100],
    surface: horizonPalette.alpha.white.a82,
    surfaceElevated: horizonPalette.alpha.white.a92,
    card: horizonPalette.alpha.white.a82,
    cardMuted: horizonPalette.alpha.white.a60,

    primary: horizonPalette.base.black,
    primaryPressed: horizonPalette.slate[950],
    accent: horizonPalette.violet[500],

    textPrimary: horizonPalette.base.black,
    textSecondary: horizonPalette.slate[900],
    textMuted: horizonPalette.gray[500],
    textOnPrimary: horizonPalette.base.white,
    totalCardAccentLabel: horizonPalette.base.white,
    totalCardAccentAmount: horizonPalette.base.white,

    border: horizonPalette.alpha.violet500.a18,
    borderStrong: horizonPalette.alpha.violet500.a30,

    success: horizonPalette.status.success,
    warning: horizonPalette.status.warning,
    danger: horizonPalette.status.danger,
    info: horizonPalette.status.info,

    overlay: horizonPalette.alpha.slate950.a24,
    backdrop: horizonPalette.alpha.white.a72,
    scrim: horizonPalette.base.black,
    modalSheetBackground: horizonPalette.alpha.white.a72,
    modalOverlaySoft: horizonPalette.alpha.black.a48,
    calendarNavSurface: horizonPalette.alpha.violet500.a18,
    calendarRangeSurface: horizonPalette.alpha.violet500.a24,
    calendarSelectedText: horizonPalette.base.white,
    calendarDisabledText: horizonPalette.gray[500],

    iconPrimary: horizonPalette.base.black,
    iconSecondary: horizonPalette.slate[900],
    inputPlaceholder: horizonPalette.gray[500],

    inputBackground: horizonPalette.alpha.white.a92,
    inputBorder: horizonPalette.alpha.violet500.a18,
    inputBorderStrong: horizonPalette.alpha.violet500.a30,

    destructiveSurface: horizonPalette.alpha.red500.a12,
    destructiveBorder: horizonPalette.alpha.red500.a45,
    successSurface: horizonPalette.alpha.violet500.a18,
    warningSurface: horizonPalette.alpha.cyan400.a25,
    codeBackground: horizonPalette.base.white,
    codeForeground: horizonPalette.base.black,
    codeBorder: horizonPalette.alpha.slate950.a24,
    codeBackgroundMuted: horizonPalette.slate[200],

    switchTrackOn: horizonPalette.violet[600],
    switchTrackOff: horizonPalette.slate[300],
    switchThumb: horizonPalette.base.white,
  },
  navigation: {
    sceneBackground: horizonPalette.slate[100],
    tabBarBlurTint: 'light',
    tabBarBorder: horizonPalette.alpha.violet500.a24,
    tabBarBackground: horizonPalette.alpha.white.a44,
    tabBarFallbackBackground: horizonPalette.alpha.white.a72,
    tabBarFallbackBorder: horizonPalette.alpha.violet500.a18,
    tabBarAndroidOverlay: horizonPalette.alpha.white.a44,
    tabBarAndroidOverlayBorder: horizonPalette.alpha.violet500.a18,
    tabBarItemActiveBackground: horizonPalette.alpha.violet500.a24,
    tabBarItemInactive: horizonPalette.slate[700],
    tabBarItemActive: horizonPalette.base.black,
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'light',
    analyticsTint: 'light',
  },
  gradients: {
    screenBackground: [
      horizonPalette.base.white,
      horizonPalette.slate[100],
      horizonPalette.slate[200],
    ],
    screenBackgroundSubtle: [horizonPalette.base.white, horizonPalette.slate[100]],
    primaryButton: [horizonPalette.slate[950], horizonPalette.base.black],
    accentSurface: [horizonPalette.violet[500], horizonPalette.violet[600]],
  },
  chart: {
    expense: [
      horizonPalette.chart.emerald,
      horizonPalette.chart.indigo,
      horizonPalette.chart.magenta,
      horizonPalette.chart.cyan,
      horizonPalette.chart.orange,
      horizonPalette.chart.blue,
      horizonPalette.chart.amber,
      horizonPalette.chart.lime,
      horizonPalette.chart.purple,
      horizonPalette.chart.coral,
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
        android: 138,
        default: 96,
      },
      surfaceScrimOpacity: {
        android: 0.035,
        default: 0.028,
      },
      accentGradientColors: [horizonPalette.violet[500], horizonPalette.violet[600]],
      accentGradientOpacity: 0.12,
      accentSheenColors: [horizonPalette.alpha.white.a60, horizonPalette.alpha.white.a10],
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
