import { ivoryPalette } from '../palettes/ivory.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const ivoryTheme: AppTheme = {
  id: THEME_IDS.ivory,
  colors: {
    background: ivoryPalette.slate[100],
    backgroundSecondary: ivoryPalette.slate[200],
    surface: ivoryPalette.base.white,
    surfaceElevated: ivoryPalette.base.white,
    card: ivoryPalette.base.white,
    cardMuted: ivoryPalette.slate[200],

    primary: ivoryPalette.violet[500],
    primaryPressed: ivoryPalette.violet[600],
    accent: ivoryPalette.blue[500],

    textPrimary: ivoryPalette.base.black,
    textSecondary: ivoryPalette.slate[700],
    textMuted: ivoryPalette.gray[500],
    textOnPrimary: ivoryPalette.base.white,
    totalCardAccentLabel: ivoryPalette.base.white,
    totalCardAccentAmount: ivoryPalette.base.white,

    border: ivoryPalette.slate[300],
    borderStrong: ivoryPalette.slate[300],

    success: ivoryPalette.status.success,
    warning: ivoryPalette.status.warning,
    danger: ivoryPalette.status.danger,
    info: ivoryPalette.status.info,

    overlay: ivoryPalette.alpha.slate950.a24,
    backdrop: ivoryPalette.alpha.white.a34,
    scrim: ivoryPalette.base.black,
    modalSheetBackground: ivoryPalette.alpha.white.a44,
    modalOverlaySoft: ivoryPalette.alpha.black.a48,
    calendarNavSurface: ivoryPalette.alpha.violet500.a18,
    calendarRangeSurface: ivoryPalette.alpha.violet500.a24,
    calendarSelectedText: ivoryPalette.base.white,
    calendarDisabledText: ivoryPalette.gray[500],

    iconPrimary: ivoryPalette.base.black,
    iconSecondary: ivoryPalette.slate[700],
    inputPlaceholder: ivoryPalette.gray[500],

    inputBackground: ivoryPalette.base.white,
    inputBorder: ivoryPalette.slate[300],
    inputBorderStrong: ivoryPalette.gray[500],

    destructiveSurface: ivoryPalette.alpha.red500.a12,
    destructiveBorder: ivoryPalette.alpha.red500.a45,
    successSurface: ivoryPalette.alpha.emerald500.a12,
    warningSurface: ivoryPalette.alpha.amber500.a20,
    codeBackground: ivoryPalette.base.white,
    codeForeground: ivoryPalette.base.black,
    codeBorder: ivoryPalette.alpha.slate950.a24,
    codeBackgroundMuted: ivoryPalette.slate[200],

    switchTrackOn: ivoryPalette.violet[500],
    switchTrackOff: ivoryPalette.slate[300],
    switchThumb: ivoryPalette.base.white,
  },
  navigation: {
    sceneBackground: ivoryPalette.slate[100],
    tabBarBlurTint: 'light',
    tabBarBorder: ivoryPalette.alpha.violet500.a24,
    tabBarBackground: ivoryPalette.alpha.white.a34,
    tabBarFallbackBackground: ivoryPalette.alpha.white.a44,
    tabBarFallbackBorder: ivoryPalette.slate[300],
    tabBarAndroidOverlay: ivoryPalette.alpha.white.a34,
    tabBarAndroidOverlayBorder: ivoryPalette.slate[300],
    tabBarItemActiveBackground: ivoryPalette.alpha.violet500.a18,
    tabBarItemInactive: ivoryPalette.gray[500],
    tabBarItemActive: ivoryPalette.violet[500],
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'light',
    analyticsTint: 'light',
  },
  gradients: {
    screenBackground: [ivoryPalette.base.white, ivoryPalette.slate[100], ivoryPalette.slate[200]],
    screenBackgroundSubtle: [ivoryPalette.base.white, ivoryPalette.slate[200]],
    primaryButton: [ivoryPalette.violet[600], ivoryPalette.violet[500]],
    accentSurface: [ivoryPalette.alpha.blue500.a35, ivoryPalette.alpha.cyan400.a25],
  },
  chart: {
    expense: [
      ivoryPalette.chart.emerald,
      ivoryPalette.chart.indigo,
      ivoryPalette.chart.magenta,
      ivoryPalette.chart.cyan,
      ivoryPalette.chart.orange,
      ivoryPalette.chart.blue,
      ivoryPalette.chart.amber,
      ivoryPalette.chart.lime,
      ivoryPalette.chart.purple,
      ivoryPalette.chart.coral,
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
        android: 0.06,
        default: 0.04,
      },
      accentGradientColors: [ivoryPalette.alpha.blue500.a35, ivoryPalette.alpha.cyan400.a25],
      accentGradientOpacity: 0.12,
      accentSheenColors: [ivoryPalette.alpha.white.a60, ivoryPalette.alpha.white.a10],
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
