const requireEnvVar = (value: string | undefined, variableName: string): string => {
  if (value) {
    return value;
  }
  const message = `Missing ${variableName} environment variable`;
  throw new Error(message);
};

export const supabaseUrl = requireEnvVar(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  'EXPO_PUBLIC_SUPABASE_URL',
);

export const supabaseAnonKey = requireEnvVar(
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
);

const resolveFunctionsUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    const functionsHost = parsed.host.replace('.supabase.co', '.functions.supabase.co');
    if (functionsHost === parsed.host) {
      throw new Error('Could not derive Supabase functions host');
    }
    return `${parsed.protocol}//${functionsHost}`;
  } catch {
    throw new Error('Invalid Supabase URL');
  }
};

export const supabaseFunctionsUrl = resolveFunctionsUrl(supabaseUrl);
