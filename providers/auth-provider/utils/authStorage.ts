import AsyncStorage from '@react-native-async-storage/async-storage';

import { USER_SIGNED_IN_STORAGE_KEY } from '@/shared/constants/Storage';

export const syncSignedInFlag = async (isSignedIn: boolean) => {
  try {
    await AsyncStorage.setItem(USER_SIGNED_IN_STORAGE_KEY, isSignedIn ? 'true' : 'false');
  } catch {
    // Best-effort persistence only.
  }
};

export const isAuthSessionMissingMessage = (message?: string) => {
  if (typeof message !== 'string') {
    return false;
  }
  const normalized = message.toLowerCase();
  return (
    normalized.includes('auth session missing') ||
    normalized.includes('missing or invalid authorization token')
  );
};
