import { useCallback } from 'react';

import type { AuthActionResult } from '@/features/auth/types/AuthProvider';
import { supabaseClient } from '@/supabase/client';

import { PASSWORD_RESET_UNAVAILABLE_ERROR } from '../constants';
import type { AuthProviderStateSetters } from '../types';
import { syncSignedInFlag } from '../utils/authStorage';

type UsePasswordRecoveryActionsOptions = Omit<AuthProviderStateSetters, 'setLoading'>;

const getOtpErrorMessage = (message: string) => {
  if (message.toLowerCase().includes('expired') || message.toLowerCase().includes('invalid')) {
    return 'This code has expired or is invalid. Please request a new code.';
  }
  return message;
};

export const usePasswordRecoveryActions = ({
  setUser,
  setPendingEmailForConfirmation,
  setPendingOtpFlow,
  setResendCooldown,
  setPasswordRecoveryVerified,
}: UsePasswordRecoveryActionsOptions) => {
  const requestPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      try {
        const { error } = await supabaseClient.functions.invoke('auth-password-reset-request', {
          body: { email: trimmedEmail },
        });

        if (error) {
          return { error: { message: PASSWORD_RESET_UNAVAILABLE_ERROR } };
        }

        setPendingEmailForConfirmation(trimmedEmail);
        setPendingOtpFlow('recovery');
        setResendCooldown(60);
        setPasswordRecoveryVerified(false);

        return { error: null, needsEmailConfirmation: true, session: null };
      } catch {
        return { error: { message: PASSWORD_RESET_UNAVAILABLE_ERROR } };
      }
    },
    [
      setPasswordRecoveryVerified,
      setPendingEmailForConfirmation,
      setPendingOtpFlow,
      setResendCooldown,
    ],
  );

  const verifyRecoveryOtp = useCallback(
    async (email: string, token: string): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedToken = token.trim();
      try {
        const { data, error } = await supabaseClient.auth.verifyOtp({
          email: trimmedEmail,
          token: trimmedToken,
          type: 'recovery',
        });

        if (error) return { error: { message: getOtpErrorMessage(error.message) } };

        const session = data.session ?? null;
        if (!session?.user) {
          return { error: { message: 'No active session returned. Please request a new code.' } };
        }

        setUser(session.user);
        await syncSignedInFlag(true);
        setPendingEmailForConfirmation(null);
        setPendingOtpFlow(null);
        setResendCooldown(0);
        setPasswordRecoveryVerified(true);

        return { error: null, needsEmailConfirmation: false, session };
      } catch {
        return { error: { message: 'An unexpected error occurred while verifying the code' } };
      }
    },
    [
      setPasswordRecoveryVerified,
      setPendingEmailForConfirmation,
      setPendingOtpFlow,
      setResendCooldown,
      setUser,
    ],
  );

  return { requestPasswordReset, verifyRecoveryOtp };
};
