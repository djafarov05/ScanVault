import type { AppThemeId } from '@/shared/theme/types';

export const THEME_IDS = {
  forest: 'forest',
  midnight: 'midnight',
  ivory: 'ivory',
  horizon: 'horizon',
  blackGold: 'blackGold',
  dardawill: 'dardawill',
} as const;

const APP_THEME_ID_VALUES = new Set<AppThemeId>(Object.values(THEME_IDS));

export const LEGACY_THEME_ID_MIGRATIONS: Record<string, AppThemeId> = {
  light: THEME_IDS.ivory,
};

export const normalizeThemeId = (value: string): AppThemeId | null => {
  const migrated = LEGACY_THEME_ID_MIGRATIONS[value] ?? value;
  return APP_THEME_ID_VALUES.has(migrated as AppThemeId) ? (migrated as AppThemeId) : null;
};

export const LIGHT_SURFACE_THEME_IDS: AppThemeId[] = [THEME_IDS.ivory, THEME_IDS.horizon];

export const GLASS_ACCENT_THEME_IDS: AppThemeId[] = [
  THEME_IDS.horizon,
  THEME_IDS.blackGold,
  THEME_IDS.dardawill,
];

export const LUXURY_ACTION_BUTTON_THEME_IDS: AppThemeId[] = [
  THEME_IDS.blackGold,
  THEME_IDS.dardawill,
];
