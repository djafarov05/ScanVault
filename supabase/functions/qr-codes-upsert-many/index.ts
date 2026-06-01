import { corsHeaders, json, requireUser } from '../_shared/supabase.ts';
import { buildInsertPayload, type SavedCodeInput } from '../_shared/saved-codes.ts';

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
    const savedCodes = Array.isArray(body?.savedCodes) ? (body.savedCodes as SavedCodeInput[]) : [];

    if (savedCodes.length === 0) {
      return json({ success: true, items: [] });
    }

    const payload = savedCodes.map((savedCode) => buildInsertPayload(savedCode, user.id));

    const { data, error } = await supabase
      .from('saved_codes')
      .upsert(payload, { onConflict: 'id' })
      .select('*');

    if (error) {
      return json({ success: false, error: error.message }, 500);
    }

    return json({ success: true, items: data ?? [] });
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
