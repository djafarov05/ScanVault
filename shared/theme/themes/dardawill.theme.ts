import { dardawillPalette } from '../palettes/dardawill.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const dardawillTheme: AppTheme = {
  id: THEME_IDS.dardawill,
  colors: {
    background: dardawillPalette.base.black,
    backgroundSecondary: dardawillPalette.slate[900],
    surface: dardawillPalette.alpha.white.a05,
    surfaceElevated: dardawillPalette.alpha.white.a10,
    card: dardawillPalette.alpha.white.a07,
    cardMuted: dardawillPalette.alpha.white.a05,

    primary: dardawillPalette.burgundy[400],
    primaryPressed: dardawillPalette.burgundy[500],
    accent: dardawillPalette.base.white,

    textPrimary: dardawillPalette.base.white,
    textSecondary: dardawillPalette.slate[200],
    textMuted: dardawillPalette.alpha.white.a60,
    textOnPrimary: dardawillPalette.base.white,
    totalCardAccentLabel: dardawillPalette.base.white,
    totalCardAccentAmount: dardawillPalette.base.white,

    border: dardawillPalette.alpha.white.a20,
    borderStrong: dardawillPalette.alpha.burgundy500.a30,

    success: dardawillPalette.status.success,
    warning: dardawillPalette.status.warning,
    danger: dardawillPalette.status.danger,
    info: dardawillPalette.status.info,

    overlay: dardawillPalette.alpha.black.a48,
    backdrop: dardawillPalette.alpha.black.a62,
    scrim: dardawillPalette.base.black,
    modalSheetBackground: dardawillPalette.alpha.slate975.a24,
    modalOverlaySoft: dardawillPalette.alpha.slate975.a30,
    calendarNavSurface: dardawillPalette.alpha.burgundy500.a18,
    calendarRangeSurface: dardawillPalette.alpha.burgundy500.a30,
    calendarSelectedText: dardawillPalette.base.white,
    calendarDisabledText: dardawillPalette.gray[500],

    iconPrimary: dardawillPalette.base.white,
    iconSecondary: dardawillPalette.slate[200],
    inputPlaceholder: dardawillPalette.alpha.white.a60,

    inputBackground: dardawillPalette.alpha.slate975.a24,
    inputBorder: dardawillPalette.alpha.white.a28,
    inputBorderStrong: dardawillPalette.alpha.burgundy500.a30,

    destructiveSurface: dardawillPalette.alpha.red500.a12,
    destructiveBorder: dardawillPalette.alpha.red500.a45,
    successSurface: dardawillPalette.alpha.slate975.a24,
    warningSurface: dardawillPalette.alpha.slate975.a24,
    codeBackground: dardawillPalette.base.white,
    codeForeground: dardawillPalette.base.black,
    codeBorder: dardawillPalette.alpha.slate950.a24,
    codeBackgroundMuted: dardawillPalette.slate[200],

    switchTrackOn: dardawillPalette.burgundy[500],
    switchTrackOff: dardawillPalette.slate[700],
    switchThumb: dardawillPalette.base.white,
  },
  navigation: {
    sceneBackground: dardawillPalette.base.black,
    tabBarBlurTint: 'dark',
    tabBarBorder: dardawillPalette.alpha.white.a12,
    tabBarBackground: dardawillPalette.alpha.slate975.a24,
    tabBarFallbackBackground: dardawillPalette.alpha.black.a62,
    tabBarFallbackBorder: dardawillPalette.alpha.white.a12,
    tabBarAndroidOverlay: dardawillPalette.alpha.black.a48,
    tabBarAndroidOverlayBorder: dardawillPalette.alpha.white.a07,
    tabBarItemActiveBackground: dardawillPalette.alpha.burgundy500.a24,
    tabBarItemInactive: dardawillPalette.slate[200],
    tabBarItemActive: dardawillPalette.base.white,
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'dark',
    analyticsTint: 'dark',
  },
  gradients: {
    screenBackground: ['#08090C', '#171219', '#250809'],
    screenBackgroundSubtle: ['#08090C', '#130D12'],
    primaryButton: ['#8B1E21', '#250809'],
    accentSurface: ['#8B1E21', '#250809'],
  },
  chart: {
    expense: [
      dardawillPalette.chart.emerald,
      dardawillPalette.chart.indigo,
      dardawillPalette.chart.magenta,
      dardawillPalette.chart.cyan,
      dardawillPalette.chart.orange,
      dardawillPalette.chart.blue,
      dardawillPalette.chart.amber,
      dardawillPalette.chart.lime,
      dardawillPalette.chart.purple,
      dardawillPalette.chart.coral,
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
        android: 148,
        default: 112,
      },
      surfaceScrimOpacity: {
        android: 0.14,
        default: 0.1,
      },
      accentGradientColors: ['rgba(139,30,33,0.12)', 'rgba(37,8,9,0.05)'],
      accentGradientOpacity: 0.1,
      accentSheenColors: ['rgba(239,227,205,0.68)', 'rgba(139,30,33,0.06)'],
      accentSheenOpacity: 0.46,
      depthColors: ['rgba(239,227,205,0.10)', 'rgba(8,9,12,0.22)'],
      depthOpacity: 0.28,
      edgeBorderWidth: 1,
      edgeBorderColor: 'rgba(239,227,205,0.28)',
      edgeBackgroundColor: 'rgba(239,227,205,0.02)',
    },
  },
  spacing,
  radius,
  typography,
  motion,
  opacity,
};
