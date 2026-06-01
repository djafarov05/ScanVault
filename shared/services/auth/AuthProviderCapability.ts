import type { User as SupabaseUser, UserIdentity } from '@supabase/supabase-js';
import { supabaseClient } from '@/supabase/client';
import { handleUnauthorizedSessionIfNeeded } from '@/shared/services/auth/UnauthorizedSessionService';

export type CurrentUserAuthProviders = {
  providers: string[];
  identitiesLoaded: boolean;
};

const PASSWORD_PROVIDER_NAMES = new Set(['email', 'password']);
const GOOGLE_PROVIDER_NAME = 'google';

// This auth-provider capability helper was created with GPT Codex-5.3 assistance (2026-05-09).
// Prompt: "Detect whether the current user can change password or uses Google-only sign-in, without exposing provider information in public auth flows."
// The result was reviewed  and manually adjusted.
const normalizeProvider = (provider: unknown): string | null => {
  if (typeof provider !== 'string') {
    return null;
  }
  const normalized = provider.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
};

const addProvider = (providers: Set<string>, provider: unknown) => {
  const normalized = normalizeProvider(provider);
  if (normalized) {
    providers.add(normalized);
  }
};

const addMetadataProviders = (providers: Set<string>, value: unknown) => {
  if (Array.isArray(value)) {
    value.forEach((provider) => addProvider(providers, provider));
    return;
  }
  addProvider(providers, value);
};

const addIdentityProviders = (providers: Set<string>, identities?: UserIdentity[] | null) => {
  identities?.forEach((identity) => {
    addProvider(providers, identity.provider);
  });
};

export const getCurrentUserAuthProviders = async (
  user: SupabaseUser | null,
): Promise<CurrentUserAuthProviders> => {
  const providers = new Set<string>();

  addIdentityProviders(providers, user?.identities ?? null);
  addMetadataProviders(providers, user?.app_metadata?.providers);
  addMetadataProviders(providers, user?.app_metadata?.provider);

  try {
    const { data, error } = await supabaseClient.auth.getUserIdentities();
    if (error) {
      await handleUnauthorizedSessionIfNeeded(error, { source: 'auth:getUserIdentities' });
      return {
        providers: Array.from(providers),
        identitiesLoaded: false,
      };
    }

    addIdentityProviders(providers, data?.identities ?? null);
    return {
      providers: Array.from(providers),
      identitiesLoaded: true,
    };
  } catch {
    return {
      providers: Array.from(providers),
      identitiesLoaded: false,
    };
  }
};

export const hasPasswordLoginCapability = (
  authProviders: CurrentUserAuthProviders | string[],
): boolean => {
  const providers = Array.isArray(authProviders) ? authProviders : authProviders.providers;
  return providers.some((provider) => PASSWORD_PROVIDER_NAMES.has(provider));
};

export const isGoogleOnlyAccount = (
  authProviders: CurrentUserAuthProviders | string[],
): boolean => {
  const providers = Array.isArray(authProviders) ? authProviders : authProviders.providers;
  return providers.includes(GOOGLE_PROVIDER_NAME) && !hasPasswordLoginCapability(providers);
};
