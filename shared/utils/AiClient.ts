import * as FileSystemLegacy from 'expo-file-system/legacy';
import { supabaseClient } from '@/supabase/client';
import { supabaseAnonKey, supabaseFunctionsUrl } from '@/supabase/config';
import type { AiFunctionResult } from '@/shared/types/Ai';
import { isNative } from '@/shared/utils/Platform';
import {
  handleUnauthorizedSession,
  handleUnauthorizedSessionIfNeeded,
  UNAUTHORIZED_SESSION_MESSAGE,
} from '@/shared/services/auth/UnauthorizedSessionService';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
export type { AiFunctionResult } from '@/shared/types/Ai';

const getFunctionUrl = (functionName: string): string => `${supabaseFunctionsUrl}/${functionName}`;

const getNativeUploadHeaders = async (): Promise<Record<string, string>> => {
  const sessionResult = await supabaseClient.auth.getSession();
  const accessToken = sessionResult.data.session?.access_token || supabaseAnonKey;

  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
};

const parseResponseJson = (value: string): unknown => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const invokeAiFunctionWithJsonInvoke = async <TBody extends Record<string, unknown>, TData>(
  functionName: string,
  body: TBody,
): Promise<AiFunctionResult<TData>> => {
  const { data, error } = await invokeProtectedSupabaseFunction(functionName, {
    body,
  });

  if (error) {
    const isUnauthorizedSessionError = error.message === UNAUTHORIZED_SESSION_MESSAGE;
    return {
      ok: false,
      status: isUnauthorizedSessionError
        ? null
        : typeof (error as { status?: unknown }).status === 'number'
          ? (error as { status: number }).status
          : null,
      errorText: typeof error.message === 'string' ? error.message : 'edge_function_error',
    };
  }

  if (data == null) {
    return {
      ok: false,
      status: null,
      errorText: 'empty_edge_response',
    };
  }

  return { ok: true, data: data as TData };
};

const invokeAiFunctionWithNativeBackgroundUpload = async <
  TBody extends Record<string, unknown>,
  TData,
>(
  functionName: string,
  body: TBody,
): Promise<AiFunctionResult<TData>> => {
  const cacheDirectory = FileSystemLegacy.cacheDirectory;
  if (!cacheDirectory) {
    return invokeAiFunctionWithJsonInvoke(functionName, body);
  }

  const requestFileUri = `${cacheDirectory}ai-request-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.json`;

  try {
    await FileSystemLegacy.writeAsStringAsync(requestFileUri, JSON.stringify(body), {
      encoding: FileSystemLegacy.EncodingType.UTF8,
    });

    const uploadResult = await FileSystemLegacy.uploadAsync(
      getFunctionUrl(functionName),
      requestFileUri,
      {
        headers: await getNativeUploadHeaders(),
        httpMethod: 'POST',
        sessionType: FileSystemLegacy.FileSystemSessionType.BACKGROUND,
        uploadType: FileSystemLegacy.FileSystemUploadType.BINARY_CONTENT,
      },
    );

    const data = parseResponseJson(uploadResult.body);
    if (uploadResult.status < 200 || uploadResult.status >= 300) {
      if (uploadResult.status === 401) {
        await handleUnauthorizedSession({ source: `edge:${functionName}` });
        return {
          ok: false,
          status: null,
          errorText: UNAUTHORIZED_SESSION_MESSAGE,
        };
      }

      const candidate = data as Record<string, unknown> | null;
      const errorText =
        candidate && typeof candidate.error === 'string'
          ? candidate.error
          : uploadResult.body || 'edge_function_error';

      return {
        ok: false,
        status: uploadResult.status,
        errorText,
      };
    }

    if (data == null) {
      return {
        ok: false,
        status: uploadResult.status,
        errorText: 'empty_edge_response',
      };
    }

    return { ok: true, data: data as TData };
  } finally {
    await FileSystemLegacy.deleteAsync(requestFileUri, { idempotent: true });
  }
};

export async function invokeAiFunction<TBody extends Record<string, unknown>, TData>(
  functionName: string,
  body: TBody,
): Promise<AiFunctionResult<TData>> {
  try {
    return isNative
      ? await invokeAiFunctionWithNativeBackgroundUpload<TBody, TData>(functionName, body)
      : await invokeAiFunctionWithJsonInvoke<TBody, TData>(functionName, body);
  } catch (error) {
    const didHandleUnauthorized = await handleUnauthorizedSessionIfNeeded(error, {
      source: `edge:${functionName}`,
    });
    return {
      ok: false,
      status: null,
      errorText: didHandleUnauthorized
        ? UNAUTHORIZED_SESSION_MESSAGE
        : error instanceof Error
          ? error.message
          : 'edge_invoke_failed',
    };
  }
}
