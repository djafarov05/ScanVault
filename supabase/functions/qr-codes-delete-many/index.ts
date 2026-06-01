import { corsHeaders, json, requireUser } from '../_shared/supabase.ts';
import { isUuid } from '../_shared/saved-codes.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ success: false, error: 'Method Not Allowed' }, 405);
  }

  try {
    const { supabase, user } = await requireUser(req);
    const body = await req.json();
    const savedCodeIds = Array.isArray(body?.savedCodeIds)
      ? Array.from(new Set(body.savedCodeIds.map((id: unknown) => String(id ?? '').trim()))).filter(
          (id) => isUuid(id),
        )
      : [];

    if (savedCodeIds.length === 0) {
      return json({ success: true, deletedCount: 0 });
    }

    const { error } = await supabase
      .from('saved_codes')
      .delete()
      .in('id', savedCodeIds)
      .eq('user_id', user.id);

    if (error) {
      return json({ success: false, error: error.message }, 500);
    }

    return json({ success: true, deletedCount: savedCodeIds.length });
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
