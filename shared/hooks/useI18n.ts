import { useTranslation } from 'react-i18next';
import { initI18n } from '@/i18n';

export const useI18n = () => {
  const { t, i18n } = useTranslation();

  const getEnglishFallback = (key: string): string | null => {
    try {
      if (!key || !i18n) {
        return null;
      }

      const resourceValue = i18n.getResource?.('en', 'translation', key);
      if (typeof resourceValue === 'string' && resourceValue.length > 0) {
        return resourceValue;
      }

      const bundle = i18n.getResourceBundle?.('en', 'translation');
      if (!bundle || typeof bundle !== 'object') {
        return null;
      }

      const fallbackValue = key.split('.').reduce<unknown>((current, part) => {
        if (
          current &&
          typeof current === 'object' &&
          part in (current as Record<string, unknown>)
        ) {
          return (current as Record<string, unknown>)[part];
        }
        return undefined;
      }, bundle);

      return typeof fallbackValue === 'string' && fallbackValue.length > 0 ? fallbackValue : null;
    } catch {
      return null;
    }
  };

  const safeT = (key: string, options?: any): string => {
    try {
      if (!key || typeof key !== 'string') {
        return String(key || '');
      }

      const result = t ? t(key, options) : key;

      if (typeof result === 'string') {
        if (result === key) {
          const fallback = getEnglishFallback(key);
          if (fallback) {
            return fallback;
          }
        }
        return result;
      } else if (result !== null && result !== undefined) {
        return String(result);
      } else {
        return getEnglishFallback(key) ?? key;
      }
    } catch {
      return getEnglishFallback(key) ?? String(key || '');
    }
  };

  const safeChangeLanguage = async (lng: string): Promise<void> => {
    try {
      if (!lng || typeof lng !== 'string') {
        return;
      }

      await initI18n();

      if (i18n?.changeLanguage && i18n.isInitialized) {
        await i18n.changeLanguage(lng);
      }
    } catch {
      // Keep language changes quiet; callers surface user-visible errors when needed.
    }
  };

  return {
    t: safeT,
    changeLanguage: safeChangeLanguage,
    currentLanguage: i18n?.language || 'en',
  };
};
