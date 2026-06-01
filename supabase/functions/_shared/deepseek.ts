import { createClient } from 'npm:@supabase/supabase-js@2';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

export function getDeepSeekApiKey(): string {
  const apiKey = Deno.env.get('DEEPSEEK_API_KEY');

  if (!apiKey) {
    throw new Error('Missing DEEPSEEK_API_KEY');
  }

  return apiKey;
}

export function getDeepSeekModel(): string {
  return Deno.env.get('DEEPSEEK_MODEL') ?? 'deepseek-v4-flash';
}

type DeepSeekMessage = {
  role: string;
  content: string;
};

type DeepSeekJsonOptions = {
  maxTokens?: number;
};

function parseDeepSeekJson(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    throw new Error(`DeepSeek returned invalid JSON: ${content.slice(0, 500)}`);
  }
}

async function sendDeepSeekRequest(
  apiKey: string,
  messages: DeepSeekMessage[],
  options?: DeepSeekJsonOptions,
  includeThinking = true,
) {
  const body: Record<string, unknown> = {
    model: getDeepSeekModel(),
    response_format: { type: 'json_object' },
    temperature: 0,
    max_tokens: options?.maxTokens ?? 1000,
    messages,
  };

  if (includeThinking) {
    body.thinking = { type: 'disabled' };
  }

  return fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
}

export async function callDeepSeekJsonObject(
  messages: DeepSeekMessage[],
  options?: DeepSeekJsonOptions,
) {
  const apiKey = getDeepSeekApiKey();

  let response = await sendDeepSeekRequest(apiKey, messages, options, true);

  if (!response.ok && response.status === 400) {
    response = await sendDeepSeekRequest(apiKey, messages, options, false);
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`DeepSeek error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error('DeepSeek returned empty content');
  }

  return parseDeepSeekJson(content);
}
