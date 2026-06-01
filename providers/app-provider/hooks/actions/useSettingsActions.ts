import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n, { initI18n } from '@/i18n';
import { APP_LANGUAGES, type SupportedLanguage } from '@/shared/constants/App';
import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';

type UseSettingsActionsOptions = {
  isMountedRef: MutableRefObject<boolean>;
  setError: Dispatch<SetStateAction<string | null>>;
  setLanguageState: Dispatch<SetStateAction<SupportedLanguage>>;
};

export const useSettingsActions = ({
  isMountedRef,
  setError,
  setLanguageState,
}: UseSettingsActionsOptions) => {
  const setLanguage = useCallback(
    async (newLanguage: SupportedLanguage) => {
      try {
        if (!isMountedRef.current || !newLanguage?.code) return;
        const validLanguage = APP_LANGUAGES.find((lang) => lang.code === newLanguage.code);
        if (!validLanguage) return;
        setLanguageState(validLanguage);
        await AsyncStorage.setItem(APP_STORAGE_KEYS.LANGUAGE, JSON.stringify(validLanguage));
        try {
          await initI18n();
          if (i18n.isInitialized && i18n.changeLanguage) {
            await i18n.changeLanguage(validLanguage.code);
          }
        } catch {
          // Persisted language is still saved; i18n can initialize on the next app load.
        }
      } catch {
        setError('Failed to save language setting');
      }
    },
    [isMountedRef, setError, setLanguageState],
  );

  return { setLanguage };
};
