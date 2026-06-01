import { useMemo } from 'react';

import type { AuthContextType } from '@/features/auth/types/AuthProvider';

import { useAccountDeletion } from './useAccountDeletion';
import { useAuthProviderState } from './useAuthProviderState';
import { useAuthSessionLifecycle } from './useAuthSessionLifecycle';
import { useEmailPasswordAuthActions } from './useEmailPasswordAuthActions';
import { useOtpAuthActions } from './useOtpAuthActions';
import { usePasswordActions } from './usePasswordActions';
import { usePasswordRecoveryActions } from './usePasswordRecoveryActions';
import { useResendCooldownTimer } from './useResendCooldownTimer';

export const useAuthProviderValue = (): AuthContextType => {
  const state = useAuthProviderState();
  const {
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
  } = state;

  useResendCooldownTimer(resendCooldown, setResendCooldown);

  const setters = {
    setUser,
    setLoading,
    setPendingEmailForConfirmation,
    setPendingOtpFlow,
    setResendCooldown,
    setPasswordRecoveryVerified,
  };
  const { refreshSession } = useAuthSessionLifecycle(setters);
  const emailPasswordActions = useEmailPasswordAuthActions({
    ...setters,
    clearLocalAuthState,
  });
  const deleteAccount = useAccountDeletion({
    setUser,
    setLoading,
    clearLocalAuthState,
  });
  const otpActions = useOtpAuthActions({
    pendingEmailForConfirmation,
    pendingOtpFlow,
    resendCooldown,
    ...setters,
  });
  const passwordRecoveryActions = usePasswordRecoveryActions(setters);
  const passwordActions = usePasswordActions({
    user,
    passwordRecoveryVerified,
    ...setters,
  });

  return useMemo(
    () => ({
      user,
      loading,
      ...emailPasswordActions,
      deleteAccount,
      refreshSession,
      ...otpActions,
      resendCooldown,
      pendingEmailForConfirmation,
      pendingOtpFlow,
      isAuthenticated: !!user,
      ...passwordRecoveryActions,
      ...passwordActions,
      passwordRecoveryVerified,
    }),
    [
      user,
      loading,
      emailPasswordActions,
      deleteAccount,
      refreshSession,
      otpActions,
      resendCooldown,
      pendingEmailForConfirmation,
      pendingOtpFlow,
      passwordRecoveryActions,
      passwordActions,
      passwordRecoveryVerified,
    ],
  );
};
