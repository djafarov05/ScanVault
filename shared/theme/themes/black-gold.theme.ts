import { blackGoldPalette } from '../palettes/black-gold.palette';
import { spacing } from '../tokens/spacing';
import { radius } from '../tokens/radius';
import { typography } from '../tokens/typography';
import { motion } from '../tokens/motion';
import { opacity } from '../tokens/opacity';
import type { AppTheme } from '../types';
import { THEME_IDS } from '../../constants/Themes';

export const blackGoldTheme: AppTheme = {
  id: THEME_IDS.blackGold,
  colors: {
    background: blackGoldPalette.base.black,
    backgroundSecondary: blackGoldPalette.slate[900],
    surface: blackGoldPalette.alpha.white.a07,
    surfaceElevated: blackGoldPalette.alpha.white.a10,
    card: blackGoldPalette.alpha.white.a07,
    cardMuted: blackGoldPalette.alpha.white.a05,

    primary: blackGoldPalette.gold[500],
    primaryPressed: blackGoldPalette.gold[600],
    accent: blackGoldPalette.gold[400],

    textPrimary: blackGoldPalette.base.white,
    textSecondary: blackGoldPalette.slate[300],
    textMuted: blackGoldPalette.alpha.white.a60,
    textOnPrimary: blackGoldPalette.base.black,
    totalCardAccentLabel: '#2A1C08',
    totalCardAccentAmount: '#170F04',

    border: blackGoldPalette.alpha.gold500.a24,
    borderStrong: blackGoldPalette.alpha.gold500.a40,

    success: blackGoldPalette.status.success,
    warning: blackGoldPalette.status.warning,
    danger: blackGoldPalette.status.danger,
    info: blackGoldPalette.status.info,

    overlay: blackGoldPalette.alpha.black.a48,
    backdrop: blackGoldPalette.alpha.black.a62,
    scrim: blackGoldPalette.base.black,
    modalSheetBackground: blackGoldPalette.alpha.slate975.a34,
    modalOverlaySoft: blackGoldPalette.alpha.slate975.a30,
    calendarNavSurface: blackGoldPalette.alpha.gold500.a18,
    calendarRangeSurface: blackGoldPalette.alpha.gold500.a30,
    calendarSelectedText: blackGoldPalette.base.black,
    calendarDisabledText: blackGoldPalette.gray[500],

    iconPrimary: blackGoldPalette.base.white,
    iconSecondary: blackGoldPalette.slate[200],
    inputPlaceholder: blackGoldPalette.alpha.white.a60,

    inputBackground: blackGoldPalette.alpha.white.a10,
    inputBorder: blackGoldPalette.alpha.gold500.a30,
    inputBorderStrong: blackGoldPalette.alpha.gold500.a40,

    destructiveSurface: blackGoldPalette.alpha.red500.a12,
    destructiveBorder: blackGoldPalette.alpha.red500.a45,
    successSurface: blackGoldPalette.alpha.gold500.a24,
    warningSurface: blackGoldPalette.alpha.amber500.a20,
    codeBackground: blackGoldPalette.base.white,
    codeForeground: blackGoldPalette.base.black,
    codeBorder: blackGoldPalette.alpha.slate950.a24,
    codeBackgroundMuted: blackGoldPalette.slate[200],

    switchTrackOn: blackGoldPalette.gold[500],
    switchTrackOff: blackGoldPalette.slate[700],
    switchThumb: blackGoldPalette.base.white,
  },
  navigation: {
    sceneBackground: blackGoldPalette.base.black,
    tabBarBlurTint: 'dark',
    tabBarBorder: blackGoldPalette.alpha.gold500.a24,
    tabBarBackground: blackGoldPalette.alpha.slate975.a30,
    tabBarFallbackBackground: blackGoldPalette.alpha.black.a62,
    tabBarFallbackBorder: blackGoldPalette.alpha.white.a12,
    tabBarAndroidOverlay: blackGoldPalette.alpha.black.a48,
    tabBarAndroidOverlayBorder: blackGoldPalette.alpha.white.a07,
    tabBarItemActiveBackground: blackGoldPalette.alpha.gold500.a24,
    tabBarItemInactive: blackGoldPalette.slate[300],
    tabBarItemActive: blackGoldPalette.gold[500],
  },
  blur: {
    overlayTint: 'dark',
    surfaceTint: 'dark',
    analyticsTint: 'dark',
  },
  gradients: {
    screenBackground: ['#0A0A0A', '#1C150A', '#A67C1B'],
    screenBackgroundSubtle: ['#0A0A0A', '#3D2B0E'],
    primaryButton: [blackGoldPalette.gold[600], blackGoldPalette.gold[500]],
    accentSurface: [blackGoldPalette.gold[500], '#6B4C12'],
  },
  chart: {
    expense: [
      blackGoldPalette.chart.emerald,
      blackGoldPalette.chart.indigo,
      blackGoldPalette.chart.magenta,
      blackGoldPalette.chart.cyan,
      blackGoldPalette.chart.orange,
      blackGoldPalette.chart.blue,
      blackGoldPalette.chart.amber,
      blackGoldPalette.chart.lime,
      blackGoldPalette.chart.purple,
      blackGoldPalette.chart.coral,
    ],
  },
  effects: {
    totalCardAccent: {
      labelOpacity: 0.92,
      labelFontWeight: typography.titleMD.fontWeight,
      amountLetterSpacing: 0.22,
      amountFontWeight: typography.titleXXLStrong.fontWeight,
      amountShadowColor: 'rgba(255,236,184,0.52)',
      amountShadowOffset: { width: 0, height: 1 },
      amountShadowRadius: 2,
    },
    glass: {
      surfaceIntensity: {
        android: 132,
        default: 92,
      },
      surfaceScrimOpacity: {
        android: 0.36,
        default: 0.32,
      },
      accentGradientColors: [blackGoldPalette.gold[500], '#6B4C12'],
      accentGradientOpacity: 0.28,
      accentSheenColors: ['rgba(255,240,194,0.42)', 'rgba(184,134,11,0.12)'],
      accentSheenOpacity: 0.24,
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
