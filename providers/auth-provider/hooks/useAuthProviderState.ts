import { useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User as SupabaseUser } from '@supabase/supabase-js';

import type { PendingOtpFlow } from '@/features/auth/types/AuthProvider';
import { SUPABASE_AUTH_STORAGE_KEY } from '@/shared/constants/Storage';

import { syncSignedInFlag } from '../utils/authStorage';

export const useAuthProviderState = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [pendingEmailForConfirmation, setPendingEmailForConfirmation] = useState<string | null>(
    null,
  );
  const [pendingOtpFlow, setPendingOtpFlow] = useState<PendingOtpFlow | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [passwordRecoveryVerified, setPasswordRecoveryVerified] = useState<boolean>(false);

  const clearLocalAuthState = useCallback(async () => {
    setUser(null);
    setPendingEmailForConfirmation(null);
    setPendingOtpFlow(null);
    setResendCooldown(0);
    setPasswordRecoveryVerified(false);
    await Promise.all([
      syncSignedInFlag(false),
      AsyncStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY),
    ]);
  }, []);

  return {
    user,
    setUser,
    loading,
    setLoading,
    pendingEmailForConfirmation,
    setPendingEmailForConfirmation,
    pendingOtpFlow,
    setPendingOtpFlow,
    resendCooldown,
    setResendCooldown,
    passwordRecoveryVerified,
    setPasswordRecoveryVerified,
    clearLocalAuthState,
  };
};
