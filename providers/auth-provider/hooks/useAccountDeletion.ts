import { useCallback } from 'react';

import type { DeleteAccountResult } from '@/features/auth/types/AuthProvider';
import { handleUnauthorizedSessionIfNeeded } from '@/shared/services/auth/UnauthorizedSessionService';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
import { supabaseClient } from '@/supabase/client';

import type { AuthProviderStateSetters, ClearLocalAuthState } from '../types';
import { isAuthSessionMissingMessage } from '../utils/authStorage';

type UseAccountDeletionOptions = Pick<AuthProviderStateSetters, 'setUser' | 'setLoading'> & {
  clearLocalAuthState: ClearLocalAuthState;
};

export const useAccountDeletion = ({
  setUser,
  setLoading,
  clearLocalAuthState,
}: UseAccountDeletionOptions) => {
  return useCallback(async (): Promise<DeleteAccountResult> => {
    try {
      const { data, error } = await supabaseClient.auth.getSession();
      let session = data?.session ?? null;

      if (error) {
        if (isAuthSessionMissingMessage(error.message)) {
          const { data: refreshedData, error: refreshError } =
            await supabaseClient.auth.refreshSession();
          if (refreshError && !isAuthSessionMissingMessage(refreshError.message)) {
            await handleUnauthorizedSessionIfNeeded(refreshError, {
              source: 'auth:refreshSession:deleteAccount',
            });
            return { error: { message: refreshError.message }, status: null };
          }
          session = refreshedData?.session ?? null;
        } else {
          await handleUnauthorizedSessionIfNeeded(error, {
            source: 'auth:getSession:deleteAccount',
          });
          return { error: { message: error.message }, status: null };
        }
      }

      if (!session) {
        await clearLocalAuthState();
        return { error: { message: 'No active session. Please sign in again.' }, status: null };
      }

      let { data: functionResult, error: functionError } = await invokeProtectedSupabaseFunction<{
        status?: 'deleted' | 'already_deleted';
      }>('account-delete', { body: {} });

      if (functionError && isAuthSessionMissingMessage(functionError.message)) {
        const { data: refreshedData, error: refreshError } =
          await supabaseClient.auth.refreshSession();
        if (refreshError) {
          await handleUnauthorizedSessionIfNeeded(refreshError, {
            source: 'auth:refreshSession:accountDeleteRetry',
          });
        }
        if (!refreshError && refreshedData?.session) {
          const retryResult = await invokeProtectedSupabaseFunction<{
            status?: 'deleted' | 'already_deleted';
          }>('account-delete', { body: {} });
          functionResult = retryResult.data;
          functionError = retryResult.error;
        }
      }

      if (functionError) {
        const message =
          typeof functionError.message === 'string' && functionError.message.length > 0
            ? functionError.message
            : 'Failed to delete account';
        return { error: { message }, status: null };
      }

      const statusResult: 'deleted' | 'already_deleted' =
        functionResult?.status === 'already_deleted' ? 'already_deleted' : 'deleted';

      setUser(null);
      setLoading(false);
      await clearLocalAuthState();

      return { error: null, status: statusResult };
    } catch {
      return {
        error: { message: 'An unexpected error occurred during account deletion' },
        status: null,
      };
    }
  }, [clearLocalAuthState, setLoading, setUser]);
};
