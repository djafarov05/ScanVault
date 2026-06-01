import * as WebBrowser from 'expo-web-browser';
import type { OAuthSignInResult } from '@/features/auth/types/AuthOAuth';
import { supabaseClient } from '@/supabase/client';
import { isWeb } from '@/shared/utils/Platform';

WebBrowser.maybeCompleteAuthSession();

export const AUTH_CALLBACK_REDIRECT_URL = 'myapp://auth/callback';
export type { OAuthSignInResult } from '@/features/auth/types/AuthOAuth';

const PROCESSED_CALLBACK_TTL_MS = 5 * 60 * 1000;
const processedOAuthCallbacks = new Map<string, number>();
const inFlightOAuthCompletions = new Map<string, Promise<OAuthSignInResult>>();

const getUrlSearchParam = (url: URL, key: string) => {
  const searchValue = url.searchParams.get(key);
  if (searchValue) {
    return searchValue;
  }
  const hashParams = new URLSearchParams(url.hash.startsWith('#') ? url.hash.slice(1) : url.hash);
  return hashParams.get(key);
};

export const isPasswordRecoveryRedirectUrl = (redirectUrl: string): boolean => {
  try {
    const parsedUrl = new URL(redirectUrl);
    return getUrlSearchParam(parsedUrl, 'type') === 'recovery';
  } catch {
    return false;
  }
};

const pruneProcessedOAuthCallbacks = () => {
  const now = Date.now();
  for (const [key, timestamp] of processedOAuthCallbacks.entries()) {
    if (now - timestamp > PROCESSED_CALLBACK_TTL_MS) {
      processedOAuthCallbacks.delete(key);
    }
  }
};

const getCallbackSignature = (parsedUrl: URL): string | null => {
  const code = getUrlSearchParam(parsedUrl, 'code');
  if (code) {
    return `code:${code}`;
  }

  const accessToken = getUrlSearchParam(parsedUrl, 'access_token');
  const refreshToken = getUrlSearchParam(parsedUrl, 'refresh_token');
  if (accessToken && refreshToken) {
    return `tokens:${accessToken.slice(0, 16)}:${refreshToken.slice(0, 16)}`;
  }

  return null;
};

export const completeOAuthSessionFromRedirectUrl = async (
  redirectUrl: string,
): Promise<OAuthSignInResult> => {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(redirectUrl);
  } catch {
    return {
      error: 'Invalid auth callback URL',
      session: null,
      cancelled: false,
    };
  }

  pruneProcessedOAuthCallbacks();
  const callbackSignature = getCallbackSignature(parsedUrl);

  if (callbackSignature) {
    const inFlightCompletion = inFlightOAuthCompletions.get(callbackSignature);
    if (inFlightCompletion) {
      return inFlightCompletion;
    }
  }

  const completeCallback = async (): Promise<OAuthSignInResult> => {
    if (callbackSignature && processedOAuthCallbacks.has(callbackSignature)) {
      const { data: existingSessionData } = await supabaseClient.auth.getSession();
      if (existingSessionData.session) {
        return {
          error: null,
          session: existingSessionData.session,
          cancelled: false,
        };
      }
    }

    const code = getUrlSearchParam(parsedUrl, 'code');
    if (code) {
      const { data, error } = await supabaseClient.auth.exchangeCodeForSession(code);
      if (error) {
        return {
          error: error.message || 'Failed to complete Google sign in',
          session: null,
          cancelled: false,
        };
      }
      if (callbackSignature) {
        processedOAuthCallbacks.set(callbackSignature, Date.now());
      }
      return {
        error: null,
        session: data.session ?? null,
        cancelled: false,
      };
    }

    const accessToken = getUrlSearchParam(parsedUrl, 'access_token');
    const refreshToken = getUrlSearchParam(parsedUrl, 'refresh_token');
    if (accessToken && refreshToken) {
      const { data, error } = await supabaseClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) {
        return {
          error: error.message || 'Failed to complete Google sign in',
          session: null,
          cancelled: false,
        };
      }
      if (callbackSignature) {
        processedOAuthCallbacks.set(callbackSignature, Date.now());
      }
      return {
        error: null,
        session: data.session ?? null,
        cancelled: false,
      };
    }

    return {
      error: 'Missing auth callback parameters',
      session: null,
      cancelled: false,
    };
  };

  if (!callbackSignature) {
    return completeCallback();
  }

  const completionPromise = completeCallback().finally(() => {
    inFlightOAuthCompletions.delete(callbackSignature);
  });
  inFlightOAuthCompletions.set(callbackSignature, completionPromise);
  return completionPromise;
};

export const signInWithGoogleOAuth = async (): Promise<OAuthSignInResult> => {
  if (isWeb) {
    if (typeof window === 'undefined') {
      return {
        error: 'Web OAuth is unavailable in this environment',
        session: null,
        cancelled: false,
      };
    }

    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      },
    });

    if (error) {
      return {
        error: error.message || 'Failed to start Google sign in',
        session: null,
        cancelled: false,
      };
    }

    return {
      error: null,
      session: null,
      cancelled: false,
      redirected: true,
    };
  }

  const { data, error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: AUTH_CALLBACK_REDIRECT_URL,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    return {
      error: error.message || 'Failed to start Google sign in',
      session: null,
      cancelled: false,
    };
  }

  const authUrl = data?.url;
  if (!authUrl) {
    return {
      error: 'Missing Google OAuth URL',
      session: null,
      cancelled: false,
    };
  }

  const authResult = await WebBrowser.openAuthSessionAsync(authUrl, AUTH_CALLBACK_REDIRECT_URL);
  if (authResult.type !== 'success') {
    return {
      error: null,
      session: null,
      cancelled: true,
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(authResult.url);
  } catch {
    return {
      error: 'Invalid auth callback URL',
      session: null,
      cancelled: false,
    };
  }

  const accessToken = getUrlSearchParam(parsedUrl, 'access_token');
  const refreshToken = getUrlSearchParam(parsedUrl, 'refresh_token');
  if (accessToken && refreshToken) {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (sessionError) {
      return {
        error: sessionError.message || 'Failed to complete Google sign in',
        session: null,
        cancelled: false,
      };
    }
    return {
      error: null,
      session: sessionData.session ?? null,
      cancelled: false,
    };
  }

  return completeOAuthSessionFromRedirectUrl(authResult.url);
};
