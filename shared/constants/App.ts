export type SupportedLanguage = {
  code: string;
  nameKey: string;
  flag: string;
};

export const APP_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', nameKey: 'languages.en', flag: '🇺🇸' },
  { code: 'es', nameKey: 'languages.es', flag: '🇪🇸' },
  { code: 'fr', nameKey: 'languages.fr', flag: '🇫🇷' },
  { code: 'de', nameKey: 'languages.de', flag: '🇩🇪' },
  { code: 'it', nameKey: 'languages.it', flag: '🇮🇹' },
  { code: 'pt', nameKey: 'languages.pt', flag: '🇵🇹' },
  { code: 'ru', nameKey: 'languages.ru', flag: '🇷🇺' },
  { code: 'zh', nameKey: 'languages.zh', flag: '🇨🇳' },
  { code: 'uk', nameKey: 'languages.uk', flag: '🇺🇦' },
  { code: 'tr', nameKey: 'languages.tr', flag: '🇹🇷' },
  { code: 'lt', nameKey: 'languages.lt', flag: '🇱🇹' },
  { code: 'be', nameKey: 'languages.be', flag: '🇧🇾' },
  { code: 'az', nameKey: 'languages.az', flag: '🇦🇿' },
];

export const STATE_PERSIST_DEBOUNCE_MS = 120;
