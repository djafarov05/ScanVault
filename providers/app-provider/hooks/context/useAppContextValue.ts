import { APP_LANGUAGES } from '@/shared/constants/App';
import { DEFAULT_QR_CODE_CATEGORIES } from '@/shared/constants/QrCodes';

export const useAppContextValue = <T extends object>(value: T) => ({
  ...value,
  codeCategories: DEFAULT_QR_CODE_CATEGORIES,
  languages: APP_LANGUAGES,
});
