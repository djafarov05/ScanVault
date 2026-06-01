import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type SortBy = 'date' | 'title' | 'category';
type SortDir = 'asc' | 'desc';

type ListSavedCodesRequest = {
  limit?: number;
  offset?: number;
  sortBy?: SortBy;
  sortDir?: SortDir;
  search?: string;
  filters?: {
    category?: string;
  };
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });

function normalizeLimit(value?: number): number {
  if (!value || Number.isNaN(value)) return 20;
  return Math.min(Math.max(value, 1), 100);
}

function normalizeOffset(value?: number): number {
  if (!value || Number.isNaN(value)) return 0;
  return Math.max(value, 0);
}

function normalizeSortBy(value?: string): SortBy {
  if (value === 'title' || value === 'category') return value;
  return 'date';
}

function normalizeSortDir(value?: string): SortDir {
  return value === 'asc' ? 'asc' : 'desc';
}

function escapePostgrestOrValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/,/g, '\\,');
}

function normalizeCategory(value: unknown): string {
  const normalized = String(value ?? '')
    .trim()
    .replace(/^codeCategories\./i, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase();
  const compact = normalized.replace(/[\s_-]+/g, '');

  if (compact === 'receipt' || compact === 'receipts') return 'receipts';
  if (compact === 'loyaltycard' || compact === 'loyaltycards') return 'loyaltyCards';
  if (compact === 'ticket' || compact === 'tickets') return 'tickets';
  if (compact === 'other') return 'other';

  return '';
}

function getSearchCategoryVariants(search: string): string[] {
  const normalized = search.trim().toLowerCase();
  const compact = normalized.replace(/\s+/g, '');
  const variants = new Set<string>();

  if (compact.length > 0) {
    variants.add(compact);
  }

  const categories = [
    { key: 'receipts', labels: ['receipts', 'receipt'] },
    {
      key: 'loyaltyCards',
      labels: ['loyalty cards', 'loyaltycards', 'loyalty_card', 'loyalty', 'cards'],
    },
    { key: 'tickets', labels: ['tickets', 'ticket'] },
    { key: 'other', labels: ['other'] },
  ];

  for (const category of categories) {
    const matchesCategory = category.labels.some((label) => {
      const normalizedLabel = label.toLowerCase();
      const compactLabel = normalizedLabel.replace(/\s+/g, '');
      return normalizedLabel.includes(normalized) || compactLabel.includes(compact);
    });

    if (matchesCategory) {
      variants.add(category.key);
      variants.add(`codeCategories.${category.key}`);
    }
  }

  return Array.from(variants);
}

function getCategoryFilterVariants(category: string): string[] {
  const normalized = normalizeCategory(category);
  const variants = new Set<string>();

  if (normalized.length > 0) {
    variants.add(normalized);
    variants.add(`codeCategories.${normalized}`);
  }

  return Array.from(variants);
}

function buildSearchFilter(search: string): string {
  const escapedSearch = escapePostgrestOrValue(search);
  const clauses = [
    `label.ilike.%${escapedSearch}%`,
    `data.ilike.%${escapedSearch}%`,
    `category.ilike.%${escapedSearch}%`,
  ];

  for (const variant of getSearchCategoryVariants(search)) {
    const escapedVariant = escapePostgrestOrValue(variant);
    clauses.push(`category.ilike.%${escapedVariant}%`);
  }

  return clauses.join(',');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method Not Allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const projectPublishableKey = Deno.env.get('PROJECT_PUBLISHABLE_KEY');
  const authHeader = req.headers.get('Authorization');

  if (!supabaseUrl || !projectPublishableKey) {
    return json({ error: 'Missing Supabase environment variables' }, 500);
  }

  if (!authHeader) {
    return json({ error: 'Missing Authorization header' }, 401);
  }

  let body: ListSavedCodesRequest;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const limit = normalizeLimit(body.limit);
  const offset = normalizeOffset(body.offset);
  const sortBy = normalizeSortBy(body.sortBy);
  const sortDir = normalizeSortDir(body.sortDir);
  const search = body.search?.trim() || null;
  const category = body.filters?.category?.trim() || null;

  const supabase = createClient(supabaseUrl, projectPublishableKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
    auth: {
      persistSession: false,
    },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return json({ error: 'Unauthorized' }, 401);
  }

  let query = supabase.from('saved_codes').select('*', { count: 'exact' }).eq('user_id', user.id);

  if (category) {
    query = query.in('category', getCategoryFilterVariants(category));
  }

  if (search) {
    query = query.or(buildSearchFilter(search));
  }

  if (sortBy === 'date') {
    query = query
      .order('date_scanned', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('created_at', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('id', { ascending: sortDir === 'asc' });
  } else if (sortBy === 'title') {
    query = query
      .order('label', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('created_at', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('id', { ascending: sortDir === 'asc' });
  } else {
    query = query
      .order('category', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('created_at', { ascending: sortDir === 'asc', nullsFirst: false })
      .order('id', { ascending: sortDir === 'asc' });
  }

  const from = offset;
  const to = offset + limit;

  const { data: rows, count, error } = await query.range(from, to);

  if (error) {
    return json({ error: error.message }, 500);
  }

  const safeRows = rows ?? [];
  const hasMore = safeRows.length > limit;
  const items = hasMore ? safeRows.slice(0, limit) : safeRows;

  return json({
    items,
    totalCount: count ?? 0,
    hasMore,
    nextOffset: hasMore ? offset + limit : null,
  });
});
