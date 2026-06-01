import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ENV = {
  url: Deno.env.get('SUPABASE_URL'),
  publishable: Deno.env.get('PROJECT_PUBLISHABLE_KEY'),
  service: Deno.env.get('SERVER_SECRET_KEY'),
};
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      ...CORS_HEADERS,
    },
  });
const textOK = () =>
  new Response('ok', {
    headers: CORS_HEADERS,
  });
const bearerFrom = (req) => {
  const h = req.headers.get('Authorization');
  return h && h.startsWith('Bearer ') ? h : null;
};
async function getUserIdWith(userClient) {
  const { data, error } = await userClient.auth.getUser();
  if (error || !data?.user) return null;
  return data.user.id;
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return textOK();
  if (req.method !== 'POST')
    return json(
      {
        error: 'Method Not Allowed',
      },
      405,
    );
  const authHeader = bearerFrom(req);
  if (!authHeader)
    return json(
      {
        error: 'Missing or invalid Authorization header',
      },
      401,
    );
  if (!ENV.url || !ENV.publishable) {
    return json(
      {
        error: 'Missing SUPABASE_URL or PROJECT_PUBLISHABLE_KEY',
      },
      500,
    );
  }
  const userClient = createClient(ENV.url, ENV.publishable, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
    auth: {
      persistSession: false,
    },
  });
  const userId = await getUserIdWith(userClient);
  if (!userId)
    return json(
      {
        error: 'Invalid session',
      },
      401,
    );
  if (!ENV.service) {
    return json({
      status: 'partial',
      message:
        'Set SERVER_SECRET_KEY in Edge Function Secrets and redeploy to remove the auth user (cascade will handle related tables).',
    });
  }
  const admin = createClient(ENV.url, ENV.service, {
    auth: {
      persistSession: false,
    },
  });
  const { error: delErr } = await admin.auth.admin.deleteUser(userId);
  if (delErr) {
    const msg = delErr?.message ?? String(delErr);
    if (/not\s*found/i.test(msg))
      return json({
        status: 'already_deleted',
      });
    return json(
      {
        error: `Auth user delete failed: ${msg}`,
      },
      500,
    );
  }
  return json({
    status: 'deleted',
  });
});
