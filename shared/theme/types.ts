import type { spacing } from './tokens/spacing';
import type { radius } from './tokens/radius';
import type { typography } from './tokens/typography';
import type { motion } from './tokens/motion';
import type { opacity } from './tokens/opacity';
import type { AppThemeEffects } from './tokens/effects';

export type AppThemeId = 'forest' | 'midnight' | 'ivory' | 'horizon' | 'blackGold' | 'dardawill';

export type AppTheme = {
  id: AppThemeId;
  colors: {
    background: string;
    backgroundSecondary: string;
    surface: string;
    surfaceElevated: string;
    card: string;
    cardMuted: string;

    primary: string;
    primaryPressed: string;
    accent: string;

    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textOnPrimary: string;
    totalCardAccentLabel: string;
    totalCardAccentAmount: string;

    border: string;
    borderStrong: string;

    success: string;
    warning: string;
    danger: string;
    info: string;

    overlay: string;
    backdrop: string;
    scrim: string;
    modalSheetBackground: string;
    modalOverlaySoft: string;
    calendarNavSurface: string;
    calendarRangeSurface: string;
    calendarSelectedText: string;
    calendarDisabledText: string;

    iconPrimary: string;
    iconSecondary: string;
    inputPlaceholder: string;

    inputBackground: string;
    inputBorder: string;
    inputBorderStrong: string;

    destructiveSurface: string;
    destructiveBorder: string;
    successSurface: string;
    warningSurface: string;
    codeBackground: string;
    codeForeground: string;
    codeBorder: string;
    codeBackgroundMuted: string;

    switchTrackOn: string;
    switchTrackOff: string;
    switchThumb: string;
  };
  navigation: {
    sceneBackground: string;
    tabBarBlurTint: 'light' | 'dark' | 'default';
    tabBarBorder: string;
    tabBarBackground: string;
    tabBarFallbackBackground: string;
    tabBarFallbackBorder: string;
    tabBarAndroidOverlay: string;
    tabBarAndroidOverlayBorder: string;
    tabBarItemActiveBackground: string;
    tabBarItemInactive: string;
    tabBarItemActive: string;
  };
  blur: {
    overlayTint: 'light' | 'dark' | 'default';
    surfaceTint: 'light' | 'dark' | 'default';
    analyticsTint: 'light' | 'dark' | 'default';
  };
  gradients: {
    screenBackground: readonly [string, string, string];
    screenBackgroundSubtle: readonly [string, string];
    primaryButton: readonly [string, string];
    accentSurface: readonly [string, string];
  };
  chart: {
    expense: readonly string[];
  };
  effects: AppThemeEffects;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  motion: typeof motion;
  opacity: typeof opacity;
};

export type ThemeContextValue = {
  theme: AppTheme;
  themeId: AppThemeId;
  setTheme: (themeId: AppThemeId) => void;
};
