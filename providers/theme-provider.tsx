import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultTheme, themes } from '@/shared/theme';
import type { AppThemeId, ThemeContextValue } from '@/shared/theme/types';
import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';
import { normalizeThemeId } from '@/shared/constants/Themes';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: React.PropsWithChildren) {
  const [themeId, setThemeId] = useState<AppThemeId>(defaultTheme.id);
  const [isThemeHydrated, setIsThemeHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadStoredTheme = async () => {
      try {
        const storedThemeId = await AsyncStorage.getItem(APP_STORAGE_KEYS.THEME_ID);
        if (!mounted || typeof storedThemeId !== 'string') {
          return;
        }

        const normalizedThemeId = normalizeThemeId(storedThemeId);
        if (normalizedThemeId) {
          setThemeId(normalizedThemeId);
        }
      } catch {
        // Theme hydration is best effort.
      } finally {
        if (mounted) {
          setIsThemeHydrated(true);
        }
      }
    };

    void loadStoredTheme();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isThemeHydrated) {
      return;
    }

    AsyncStorage.setItem(APP_STORAGE_KEYS.THEME_ID, themeId).catch(() => {});
  }, [isThemeHydrated, themeId]);

  const setTheme = useCallback((nextThemeId: AppThemeId) => {
    setThemeId((currentThemeId) => (currentThemeId === nextThemeId ? currentThemeId : nextThemeId));
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    return {
      theme: themes[themeId],
      themeId,
      setTheme,
    };
  }, [setTheme, themeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useThemeContext must be used inside ThemeProvider');
  }

  return context;
}
