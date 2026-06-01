import { supabaseClient } from '@/supabase/client';
import {
  handleUnauthorizedSessionIfNeeded,
  UNAUTHORIZED_SESSION_MESSAGE,
} from '@/shared/services/auth/UnauthorizedSessionService';

type SupabaseFunctionInvokeOptions = Parameters<typeof supabaseClient.functions.invoke>[1];

export async function invokeProtectedSupabaseFunction<TData = unknown>(
  functionName: string,
  options?: SupabaseFunctionInvokeOptions,
) {
  const response = await supabaseClient.functions.invoke<TData>(functionName, options);
  if (response.error) {
    const didHandleUnauthorized = await handleUnauthorizedSessionIfNeeded(response.error, {
      source: `edge:${functionName}`,
    });
    if (didHandleUnauthorized) {
      return {
        ...response,
        error: {
          ...response.error,
          message: UNAUTHORIZED_SESSION_MESSAGE,
        },
      };
    }
  }

  return response;
}
