import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ru from './locales/ru.json';
import uk from './locales/uk.json';
import tr from './locales/tr.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import it from './locales/it.json';
import pt from './locales/pt.json';
import zh from './locales/zh.json';
import lt from './locales/lt.json';
import be from './locales/be.json';
import az from './locales/az.json';

const resources = {
  en: {
    translation: en,
  },
  ru: {
    translation: ru,
  },
  uk: {
    translation: uk,
  },
  tr: {
    translation: tr,
  },
  es: {
    translation: es,
  },
  fr: {
    translation: fr,
  },
  de: {
    translation: de,
  },
  it: {
    translation: it,
  },
  pt: {
    translation: pt,
  },
  zh: {
    translation: zh,
  },
  lt: {
    translation: lt,
  },
  be: {
    translation: be,
  },
  az: {
    translation: az,
  },
};

let isInitialized = false;
let initPromise: Promise<void> | null = null;

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs),
    ),
  ]);
};

const initI18n = async (): Promise<void> => {
  if (isInitialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      if (!i18n.isInitialized) {
        await withTimeout(
          i18n.use(initReactI18next).init({
            resources,
            lng: 'en',
            fallbackLng: 'en',
            interpolation: {
              escapeValue: false,
            },
            react: {
              useSuspense: false,
            },
            debug: false,
            load: 'languageOnly',
            cleanCode: true,
            returnEmptyString: false,
            returnNull: false,
          }),
          5000, // 5 second timeout
        );
      }
      isInitialized = true;
    } catch (error) {
      isInitialized = false;
      initPromise = null;
      throw error;
    }
  })();

  return initPromise;
};

initI18n().catch(() => {
  isInitialized = false;
  initPromise = null;
});

export { initI18n };

export default i18n;
