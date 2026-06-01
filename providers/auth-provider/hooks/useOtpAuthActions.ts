import { useCallback } from 'react';

import type {
  AuthActionResult,
  PendingOtpFlow,
  ResendConfirmationResult,
} from '@/features/auth/types/AuthProvider';
import { supabaseClient } from '@/supabase/client';

import { PASSWORD_RESET_UNAVAILABLE_ERROR } from '../constants';
import type { AuthProviderStateSetters } from '../types';
import { syncSignedInFlag } from '../utils/authStorage';

type UseOtpAuthActionsOptions = Omit<AuthProviderStateSetters, 'setLoading'> & {
  pendingEmailForConfirmation: string | null;
  pendingOtpFlow: PendingOtpFlow | null;
  resendCooldown: number;
};

const getOtpErrorMessage = (message: string) => {
  if (message.toLowerCase().includes('expired') || message.toLowerCase().includes('invalid')) {
    return 'This code has expired or is invalid. Please request a new code.';
  }
  return message;
};

export const useOtpAuthActions = ({
  pendingEmailForConfirmation,
  pendingOtpFlow,
  resendCooldown,
  setUser,
  setPendingEmailForConfirmation,
  setPendingOtpFlow,
  setResendCooldown,
  setPasswordRecoveryVerified,
}: UseOtpAuthActionsOptions) => {
  const verifyEmailOtp = useCallback(
    async (
      email: string,
      token: string,
      verificationType: 'signup' | 'email' = 'signup',
    ): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedToken = token.trim();
      try {
        const { data, error } = await supabaseClient.auth.verifyOtp({
          email: trimmedEmail,
          token: trimmedToken,
          type: verificationType,
        });

        if (error) return { error: { message: getOtpErrorMessage(error.message) } };

        const session = data.session ?? null;
        if (!session?.user) {
          return { error: { message: 'No active session returned. Please request a new code.' } };
        }

        setUser(session.user);
        setPendingEmailForConfirmation(null);
        setPendingOtpFlow(null);
        setResendCooldown(0);
        await syncSignedInFlag(true);
        return { error: null, needsEmailConfirmation: false, session };
      } catch {
        return { error: { message: 'An unexpected error occurred while verifying the code' } };
      }
    },
    [setPendingEmailForConfirmation, setPendingOtpFlow, setResendCooldown, setUser],
  );

  const resendConfirmationCode = useCallback(async (): Promise<ResendConfirmationResult> => {
    if (!pendingEmailForConfirmation) {
      return {
        error: { message: 'No email available for confirmation' },
        remainingSeconds: resendCooldown,
      };
    }

    if (resendCooldown > 0) {
      return {
        error: { message: 'Please wait before requesting another code' },
        remainingSeconds: resendCooldown,
      };
    }

    try {
      const { error } =
        pendingOtpFlow === 'recovery'
          ? await supabaseClient.functions.invoke('auth-password-reset-request', {
              body: { email: pendingEmailForConfirmation },
            })
          : await supabaseClient.auth.resend({
              type: 'signup',
              email: pendingEmailForConfirmation,
            });

      if (error) {
        return {
          error: { message: PASSWORD_RESET_UNAVAILABLE_ERROR },
          remainingSeconds: resendCooldown,
        };
      }

      setResendCooldown(60);
      return { error: null, remainingSeconds: 60 };
    } catch {
      return {
        error: { message: PASSWORD_RESET_UNAVAILABLE_ERROR },
        remainingSeconds: resendCooldown,
      };
    }
  }, [pendingEmailForConfirmation, pendingOtpFlow, resendCooldown, setResendCooldown]);

  const clearPendingEmail = useCallback(() => {
    setPendingEmailForConfirmation(null);
    setPendingOtpFlow(null);
    setResendCooldown(0);
    setPasswordRecoveryVerified(false);
  }, [
    setPasswordRecoveryVerified,
    setPendingEmailForConfirmation,
    setPendingOtpFlow,
    setResendCooldown,
  ]);

  return { verifyEmailOtp, resendConfirmationCode, clearPendingEmail };
};
