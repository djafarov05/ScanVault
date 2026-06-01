import { useCallback, useEffect } from 'react';

import { supabaseClient } from '@/supabase/client';
import { handleUnauthorizedSessionIfNeeded } from '@/shared/services/auth/UnauthorizedSessionService';

import type { AuthProviderStateSetters } from '../types';
import { syncSignedInFlag } from '../utils/authStorage';

type UseAuthSessionLifecycleOptions = AuthProviderStateSetters;

export const useAuthSessionLifecycle = ({
  setUser,
  setLoading,
  setPendingEmailForConfirmation,
  setPendingOtpFlow,
  setResendCooldown,
  setPasswordRecoveryVerified,
}: UseAuthSessionLifecycleOptions) => {
  const clearPendingAuthFlows = useCallback(() => {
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

  useEffect(() => {
    let mounted = true;
    const initializeSession = async () => {
      try {
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) {
          await handleUnauthorizedSessionIfNeeded(error, { source: 'auth:getSession:init' });
        }
        const nextUser = data?.session?.user ?? null;
        if (!mounted) return;
        setUser(nextUser);
        await syncSignedInFlag(!!nextUser);
        if (nextUser) clearPendingAuthFlows();
      } catch {
        if (!mounted) return;
        await syncSignedInFlag(false);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initializeSession();

    const { data: authSubscription } = supabaseClient.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        const nextUser = session?.user ?? null;
        setUser(nextUser);
        await syncSignedInFlag(!!nextUser);
        if (event === 'PASSWORD_RECOVERY') {
          setPasswordRecoveryVerified(true);
        }
      },
    );

    return () => {
      mounted = false;
      authSubscription.subscription?.unsubscribe();
    };
  }, [clearPendingAuthFlows, setLoading, setPasswordRecoveryVerified, setUser]);

  const refreshSession = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) {
        await handleUnauthorizedSessionIfNeeded(error, { source: 'auth:getSession:refresh' });
      }
      const nextUser = data?.session?.user ?? null;
      setUser(nextUser);
      await syncSignedInFlag(!!nextUser);
      if (nextUser) clearPendingAuthFlows();
    } catch {
      await syncSignedInFlag(false);
    } finally {
      setLoading(false);
    }
  }, [clearPendingAuthFlows, setLoading, setUser]);

  return { refreshSession, clearPendingAuthFlows };
};
