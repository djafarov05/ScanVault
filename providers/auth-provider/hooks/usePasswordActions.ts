import { useCallback } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';

import type { AuthError } from '@/features/auth/types/AuthProvider';
import {
  getCurrentUserAuthProviders,
  hasPasswordLoginCapability,
} from '@/shared/services/auth/AuthProviderCapability';
import {
  handleUnauthorizedSessionIfNeeded,
  UNAUTHORIZED_SESSION_MESSAGE,
} from '@/shared/services/auth/UnauthorizedSessionService';
import { supabaseClient } from '@/supabase/client';

import { PASSWORD_CHANGE_UNAVAILABLE_ERROR } from '../constants';
import type { AuthProviderStateSetters } from '../types';
import { syncSignedInFlag } from '../utils/authStorage';

type UsePasswordActionsOptions = Omit<AuthProviderStateSetters, 'setLoading'> & {
  user: SupabaseUser | null;
  passwordRecoveryVerified: boolean;
};

export const usePasswordActions = ({
  user,
  passwordRecoveryVerified,
  setUser,
  setPendingEmailForConfirmation,
  setPendingOtpFlow,
  setResendCooldown,
  setPasswordRecoveryVerified,
}: UsePasswordActionsOptions) => {
  const setNewPassword = useCallback(
    async (newPassword: string): Promise<{ error: AuthError | null }> => {
      try {
        if (!passwordRecoveryVerified) {
          return { error: { message: 'Please use the password reset link or code again.' } };
        }

        const { data, error } = await supabaseClient.auth.updateUser({ password: newPassword });
        if (error) {
          const didHandleUnauthorized = await handleUnauthorizedSessionIfNeeded(error, {
            source: 'auth:updateUserPassword',
          });
          return {
            error: {
              message: didHandleUnauthorized ? UNAUTHORIZED_SESSION_MESSAGE : error.message,
            },
          };
        }

        if (data.user) {
          setUser(data.user);
          await syncSignedInFlag(true);
          setPendingEmailForConfirmation(null);
          setPendingOtpFlow(null);
          setResendCooldown(0);
          setPasswordRecoveryVerified(false);
        }

        return { error: null };
      } catch {
        return { error: { message: 'An unexpected error occurred while setting new password' } };
      }
    },
    [
      passwordRecoveryVerified,
      setPasswordRecoveryVerified,
      setPendingEmailForConfirmation,
      setPendingOtpFlow,
      setResendCooldown,
      setUser,
    ],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<{ error: AuthError | null }> => {
      try {
        const email = user?.email;
        if (!email) {
          return { error: { message: 'No authenticated user found' } };
        }

        const authProviders = await getCurrentUserAuthProviders(user);
        if (!hasPasswordLoginCapability(authProviders)) {
          return { error: { message: PASSWORD_CHANGE_UNAVAILABLE_ERROR } };
        }

        const { error: signInError } = await supabaseClient.auth.signInWithPassword({
          email,
          password: currentPassword,
        });
        if (signInError) {
          return { error: { message: 'Current password is incorrect' } };
        }

        const { error: updateError } = await supabaseClient.auth.updateUser({
          password: newPassword,
        });
        if (updateError) {
          const didHandleUnauthorized = await handleUnauthorizedSessionIfNeeded(updateError, {
            source: 'auth:changePassword',
          });
          return {
            error: {
              message: didHandleUnauthorized ? UNAUTHORIZED_SESSION_MESSAGE : updateError.message,
            },
          };
        }

        return { error: null };
      } catch {
        return { error: { message: 'An unexpected error occurred while changing password' } };
      }
    },
    [user],
  );

  const markPasswordRecoveryVerified = useCallback(() => {
    setPasswordRecoveryVerified(true);
  }, [setPasswordRecoveryVerified]);

  return { setNewPassword, changePassword, markPasswordRecoveryVerified };
};
