import { useCallback } from 'react';

import type { AuthActionResult } from '@/features/auth/types/AuthProvider';
import { supabaseClient } from '@/supabase/client';

import { GENERIC_SIGN_IN_ERROR, GENERIC_SIGN_UP_ERROR } from '../constants';
import type { AuthProviderStateSetters, ClearLocalAuthState } from '../types';
import { isAuthSessionMissingMessage, syncSignedInFlag } from '../utils/authStorage';
import { isUnauthorizedError } from '@/shared/services/auth/UnauthorizedSessionService';

type UseEmailPasswordAuthActionsOptions = Omit<AuthProviderStateSetters, 'setLoading'> & {
  clearLocalAuthState: ClearLocalAuthState;
};

export const useEmailPasswordAuthActions = ({
  setUser,
  setPendingEmailForConfirmation,
  setPendingOtpFlow,
  setResendCooldown,
  setPasswordRecoveryVerified,
  clearLocalAuthState,
}: UseEmailPasswordAuthActionsOptions) => {
  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          if (error.message.toLowerCase().includes('email not confirmed')) {
            setPendingEmailForConfirmation(trimmedEmail);
            setPendingOtpFlow('signin');
            setResendCooldown(0);
            return { error: null, needsEmailConfirmation: true, session: null };
          }
          return { error: { message: GENERIC_SIGN_IN_ERROR } };
        }

        if (data.session?.user) {
          setUser(data.session.user);
          await syncSignedInFlag(true);
          setPendingEmailForConfirmation(null);
          setPendingOtpFlow(null);
          setResendCooldown(0);
          setPasswordRecoveryVerified(false);
        }

        return { error: null, needsEmailConfirmation: false, session: data.session ?? null };
      } catch {
        return { error: { message: 'An unexpected error occurred during sign in' } };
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

  const signUp = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim().toLowerCase();
      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email: trimmedEmail,
          password,
        });

        if (error) return { error: { message: GENERIC_SIGN_UP_ERROR } };

        const returnedIdentities = data.user?.identities;
        if (
          data.user &&
          Array.isArray(returnedIdentities) &&
          returnedIdentities.length === 0 &&
          !data.session
        ) {
          return { error: { message: GENERIC_SIGN_UP_ERROR } };
        }

        setPendingEmailForConfirmation(trimmedEmail);
        setPendingOtpFlow('signup');
        setResendCooldown(60);
        await syncSignedInFlag(false);

        if (data.session?.user) {
          setUser(data.session.user);
          await syncSignedInFlag(true);
          setPendingEmailForConfirmation(null);
          setPendingOtpFlow(null);
          setResendCooldown(0);
          setPasswordRecoveryVerified(false);
          return { error: null, needsEmailConfirmation: false, session: data.session ?? null };
        }

        return { error: null, needsEmailConfirmation: true, session: null };
      } catch {
        return { error: { message: 'An unexpected error occurred during sign up' } };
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

  const signOut = useCallback(async () => {
    try {
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
      if (sessionError && !isAuthSessionMissingMessage(sessionError.message)) {
        if (isUnauthorizedError(sessionError)) {
          await clearLocalAuthState();
          return { error: null };
        }
        return { error: { message: sessionError.message } };
      }

      if (!sessionData?.session) {
        await clearLocalAuthState();
        return { error: null };
      }

      const { error } = await supabaseClient.auth.signOut();
      if (error) {
        if (isAuthSessionMissingMessage(error.message) || isUnauthorizedError(error)) {
          await clearLocalAuthState();
          return { error: null };
        }
        return { error: { message: error.message } };
      }
      await clearLocalAuthState();
      return { error: null };
    } catch {
      return { error: { message: 'An unexpected error occurred during sign out' } };
    }
  }, [clearLocalAuthState]);

  return { signIn, signUp, signOut };
};
