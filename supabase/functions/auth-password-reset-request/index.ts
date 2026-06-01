import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      ...CORS_HEADERS,
    },
  });

const success = () => json({ success: true });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const normalizeProvider = (provider: unknown): string | null => {
  if (typeof provider !== 'string') {
    return null;
  }
  const normalized = provider.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
};

const collectProviders = (user: Record<string, unknown>): Set<string> => {
  const providers = new Set<string>();
  const identities = Array.isArray(user.identities) ? user.identities : [];

  for (const identity of identities) {
    if (!isRecord(identity)) {
      continue;
    }
    const provider = normalizeProvider(identity.provider);
    if (provider) {
      providers.add(provider);
    }
  }

  const appMetadata = isRecord(user.app_metadata) ? user.app_metadata : {};
  const metadataProviders = appMetadata.providers;
  if (Array.isArray(metadataProviders)) {
    for (const providerValue of metadataProviders) {
      const provider = normalizeProvider(providerValue);
      if (provider) {
        providers.add(provider);
      }
    }
  }

  const metadataProvider = normalizeProvider(appMetadata.provider);
  if (metadataProvider) {
    providers.add(metadataProvider);
  }

  return providers;
};

const hasPasswordCapability = (user: Record<string, unknown>): boolean => {
  const providers = collectProviders(user);
  return providers.has('email') || providers.has('password');
};

const findUserByEmail = async (
  admin: ReturnType<typeof createClient>,
  email: string,
): Promise<Record<string, unknown> | null> => {
  const perPage = 1000;

  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw error;
    }

    const users = data?.users ?? [];
    const match = users.find((user) => (user.email ?? '').toLowerCase() === email);
    if (match) {
      return match as unknown as Record<string, unknown>;
    }

    if (users.length < perPage) {
      return null;
    }
  }

  return null;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method Not Allowed' }, 405);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  if (!isRecord(rawBody)) {
    return json({ error: 'Invalid request body' }, 400);
  }

  const email = String(rawBody.email ?? '')
    .trim()
    .toLowerCase();

  if (!isValidEmail(email)) {
    return json({ error: 'Invalid email' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const publishableKey = Deno.env.get('PROJECT_PUBLISHABLE_KEY');
  const serviceKey = Deno.env.get('SERVER_SECRET_KEY');

  if (!supabaseUrl || !publishableKey || !serviceKey) {
    return json({ error: 'Password reset is temporarily unavailable' }, 500);
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  try {
    const user = await findUserByEmail(admin, email);
    if (!user || !hasPasswordCapability(user)) {
      return success();
    }

    const publicClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false },
    });

    const { error } = await publicClient.auth.resetPasswordForEmail(email);
    void error;

    return success();
  } catch {
    return json({ error: 'Password reset is temporarily unavailable' }, 500);
  }
});
