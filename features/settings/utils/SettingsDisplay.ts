import { THEME_IDS } from '@/shared/constants/Themes';
import { themes as availableThemes } from '@/shared/theme';
import type { AppThemeId } from '@/shared/theme/types';
import type {
  Language,
  SettingsThemeOption,
  SettingsTranslate,
} from '@/features/settings/types/Settings';
import type { SettingsExportErrorCode } from '@/features/settings/types/SettingsExport';

const THEME_NAME_KEY_BY_ID: Record<AppThemeId, string> = {
  [THEME_IDS.forest]: 'settings.themeForest',
  [THEME_IDS.midnight]: 'settings.themeMidnight',
  [THEME_IDS.ivory]: 'settings.themeIvory',
  [THEME_IDS.horizon]: 'settings.themeHorizon',
  [THEME_IDS.blackGold]: 'settings.themeBlackGold',
  [THEME_IDS.dardawill]: 'settings.themeDardawill',
};

const EXPORT_ERROR_KEY_BY_CODE: Record<SettingsExportErrorCode, string> = {
  request_failed: 'settings.exportErrorRequestFailed',
  invalid_response: 'settings.exportErrorInvalidResponse',
  file_delivery_failed: 'settings.exportErrorFileDelivery',
  unknown: 'settings.exportError',
};

const THEME_OPTION_CONFIG = [
  { id: THEME_IDS.forest, theme: availableThemes.forest },
  { id: THEME_IDS.midnight, theme: availableThemes.midnight },
  { id: THEME_IDS.ivory, theme: availableThemes.ivory },
  { id: THEME_IDS.horizon, theme: availableThemes.horizon },
  { id: THEME_IDS.blackGold, theme: availableThemes.blackGold },
  { id: THEME_IDS.dardawill, theme: availableThemes.dardawill },
] as const;

export const getSettingsThemeName = (t: SettingsTranslate, id: AppThemeId): string => {
  return t(THEME_NAME_KEY_BY_ID[id] ?? THEME_NAME_KEY_BY_ID[THEME_IDS.ivory]);
};

export const createSettingsThemeOptions = (t: SettingsTranslate): SettingsThemeOption[] => {
  return THEME_OPTION_CONFIG.map(({ id, theme }) => ({
    id,
    label: getSettingsThemeName(t, id),
    preview: [
      theme.gradients.screenBackgroundSubtle[0],
      theme.gradients.screenBackgroundSubtle[1],
      theme.colors.primary,
    ],
  }));
};

export const getSettingsExportErrorMessage = (
  t: SettingsTranslate,
  code: SettingsExportErrorCode,
): string => {
  return t(EXPORT_ERROR_KEY_BY_CODE[code]);
};

const capitalizeFirst = (str: string): string =>
  str.length > 0 ? str.charAt(0).toUpperCase() + str.slice(1) : str;

export const getSettingsLanguageName = (t: SettingsTranslate, language: Language): string => {
  try {
    if (!language || !language.nameKey || !language.code) {
      return 'Unknown';
    }
    const translatedName = t(language.nameKey);
    const resolved =
      translatedName !== language.nameKey ? translatedName : language.code.toUpperCase();
    return capitalizeFirst(resolved);
  } catch {
    return language?.code?.toUpperCase() || 'Unknown';
  }
};

export { capitalizeFirst };
