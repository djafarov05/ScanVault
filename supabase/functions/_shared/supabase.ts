import { createClient } from 'npm:@supabase/supabase-js@2';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-file-name, x-locale, x-detected-code-present, x-detected-code-format, x-detected-code-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });

export function getSupabaseUserClient(req: Request) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const projectPublishableKey = Deno.env.get('PROJECT_PUBLISHABLE_KEY');
  const authHeader = req.headers.get('Authorization');

  if (!supabaseUrl || !projectPublishableKey) {
    throw new Error('Missing Supabase environment variables');
  }

  if (!authHeader) {
    throw new Error('Missing Authorization header');
  }

  return createClient(supabaseUrl, projectPublishableKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
    auth: {
      persistSession: false,
    },
  });
}

export async function requireUser(req: Request) {
  const supabase = getSupabaseUserClient(req);

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('Unauthorized');
  }

  return { supabase, user };
}
