import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { APP_STORAGE_KEYS } from '@/shared/constants/Storage';

type UsePreferenceActionsOptions = {
  isMountedRef: MutableRefObject<boolean>;
  setAiCategorizationEnabledState: Dispatch<SetStateAction<boolean>>;
  setSwipeInteractionsEnabledState: Dispatch<SetStateAction<boolean>>;
  setSwipeDeleteConfirmationEnabledState: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
};

export const usePreferenceActions = ({
  isMountedRef,
  setAiCategorizationEnabledState,
  setSwipeInteractionsEnabledState,
  setSwipeDeleteConfirmationEnabledState,
  setError,
}: UsePreferenceActionsOptions) => {
  const setAiCategorizationEnabled = useCallback(
    async (enabled: boolean) => {
      try {
        if (!isMountedRef.current) return;
        setAiCategorizationEnabledState(enabled);
        await AsyncStorage.setItem(APP_STORAGE_KEYS.AI_CATEGORIZATION, JSON.stringify(enabled));
      } catch {
        setError('Failed to save AI categorization setting');
      }
    },
    [isMountedRef, setAiCategorizationEnabledState, setError],
  );

  const setSwipeInteractionsEnabled = useCallback(
    async (enabled: boolean) => {
      try {
        if (!isMountedRef.current) return;
        setSwipeInteractionsEnabledState(enabled);
        await AsyncStorage.setItem(APP_STORAGE_KEYS.SWIPE_INTERACTIONS, JSON.stringify(enabled));
      } catch {
        setError('Failed to save swipe interactions setting');
      }
    },
    [isMountedRef, setError, setSwipeInteractionsEnabledState],
  );

  const setSwipeDeleteConfirmationEnabled = useCallback(
    async (enabled: boolean) => {
      try {
        if (!isMountedRef.current) return;
        setSwipeDeleteConfirmationEnabledState(enabled);
        await AsyncStorage.setItem(
          APP_STORAGE_KEYS.SWIPE_DELETE_CONFIRMATION,
          JSON.stringify(enabled),
        );
      } catch {
        setError('Failed to save swipe delete confirmation setting');
      }
    },
    [isMountedRef, setError, setSwipeDeleteConfirmationEnabledState],
  );

  return {
    setAiCategorizationEnabled,
    setSwipeInteractionsEnabled,
    setSwipeDeleteConfirmationEnabled,
  };
};
