import { corsHeaders, json, requireUser } from '../_shared/supabase.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method Not Allowed' }, 405);
  }

  try {
    const { supabase, user } = await requireUser(req);

    const { error } = await supabase.from('saved_codes').delete().eq('user_id', user.id);

    if (error) {
      return json({ success: false, error: error.message }, 500);
    }

    return json({ success: true });
  } catch (error) {
    return json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unexpected error',
      },
      500,
    );
  }
});
