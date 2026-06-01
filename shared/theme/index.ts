import { forestTheme } from './themes/forest.theme';
import { midnightTheme } from './themes/midnight.theme';
import { ivoryTheme } from './themes/ivory.theme';
import { horizonTheme } from './themes/horizon.theme';
import { blackGoldTheme } from './themes/black-gold.theme';
import { dardawillTheme } from './themes/dardawill.theme';
import type { AppTheme, AppThemeId } from './types';

export { forestTheme } from './themes/forest.theme';
export { midnightTheme } from './themes/midnight.theme';
export { ivoryTheme } from './themes/ivory.theme';
export { horizonTheme } from './themes/horizon.theme';
export { blackGoldTheme } from './themes/black-gold.theme';
export { dardawillTheme } from './themes/dardawill.theme';

export * from './types';

export const themes: Record<AppThemeId, AppTheme> = {
  forest: forestTheme,
  midnight: midnightTheme,
  ivory: ivoryTheme,
  horizon: horizonTheme,
  blackGold: blackGoldTheme,
  dardawill: dardawillTheme,
};

export const defaultTheme = forestTheme;
