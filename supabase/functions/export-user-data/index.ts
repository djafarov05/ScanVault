import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { strToU8, zipSync } from 'npm:fflate@0.8.2';
import type { Database } from '../../database.types.ts';
import type {
  ExportRequest,
  ExportResponse,
  ExportMeta,
  ExportZipFilePayload,
  ExportJsonContent,
  ExportFormat,
  SavedCodeExportRow,
} from './types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: ExportResponse, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });

const getEnv = (key: 'SUPABASE_URL' | 'PROJECT_PUBLISHABLE_KEY'): string => {
  const value = Deno.env.get(key);
  if (!value) {
    throw new Error(`Missing ${key}`);
  }
  return value;
};

const supabaseUrl = getEnv('SUPABASE_URL');
const projectPublishableKey = getEnv('PROJECT_PUBLISHABLE_KEY');

const escapeCsvValue = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);

  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

const buildCsv = (rows: Record<string, unknown>[], columns: string[]): string => {
  const header = columns.join(',');
  const body = rows.map((row) => columns.map((column) => escapeCsvValue(row[column])).join(','));

  return [header, ...body].join('\n');
};

const uint8ToBase64 = (bytes: Uint8Array): string => {
  const chunkSize = 0x8000;
  let binary = '';

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
};

const getDateSuffix = (): string => new Date().toISOString().slice(0, 10);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseExportRequest = async (req: Request): Promise<ExportRequest> => {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (!isRecord(rawBody)) {
    throw new Error('INVALID_BODY');
  }

  const formatValue = rawBody.format;
  if (formatValue !== 'json' && formatValue !== 'csv') {
    throw new Error('INVALID_FORMAT');
  }

  return { format: formatValue };
};

const fetchAllRows = async <
  TTable extends keyof Database['public']['Tables'],
  TRow = Database['public']['Tables'][TTable]['Row'],
>(
  supabase: ReturnType<typeof createClient<Database>>,
  tableName: TTable,
  userId: string,
): Promise<TRow[]> => {
  const pageSize = 1000;
  let from = 0;
  let hasMore = true;
  const results: TRow[] = [];

  while (hasMore) {
    const to = from + pageSize - 1;

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to);

    if (error) {
      throw error;
    }

    const rows = (data ?? []) as TRow[];
    results.push(...rows);

    hasMore = rows.length === pageSize;
    from += pageSize;
  }

  return results;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      {
        success: false,
        error: 'Method not allowed',
      },
      405,
    );
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse(
        {
          success: false,
          error: 'Unauthorized',
        },
        401,
      );
    }

    const supabase = createClient<Database>(supabaseUrl, projectPublishableKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return jsonResponse(
        {
          success: false,
          error: 'Unauthorized',
        },
        401,
      );
    }

    let format: ExportFormat;
    try {
      const parsedRequest = await parseExportRequest(req);
      format = parsedRequest.format;
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : '';
      const status =
        message === 'INVALID_JSON' || message === 'INVALID_BODY' || message === 'INVALID_FORMAT'
          ? 400
          : 500;
      const errorText =
        status === 400
          ? "Invalid export request. Expected { format: 'json' | 'csv' }."
          : 'Failed to parse export request';
      return jsonResponse(
        {
          success: false,
          error: errorText,
        },
        status,
      );
    }

    const savedCodes = await fetchAllRows<'saved_codes', SavedCodeExportRow>(
      supabase,
      'saved_codes',
      user.id,
    );

    const meta: ExportMeta = {
      generatedAt: new Date().toISOString(),
      savedCodesTotalCount: savedCodes.length,
    };

    if (format === 'json') {
      const content: ExportJsonContent = {
        meta,
        savedCodes,
      };

      const response: ExportResponse = {
        success: true,
        format: 'json',
        file: {
          fileName: `export-${getDateSuffix()}.json`,
          mimeType: 'application/json',
          content: JSON.stringify(content, null, 2),
        },
      };

      return jsonResponse(response, 200);
    }

    const savedCodeColumns = [
      'id',
      'user_id',
      'data',
      'label',
      'category',
      'type',
      'date_scanned',
      'created_by_ai',
      'metadata',
      'created_at',
      'updated_at',
    ];

    const savedCodesCsv = buildCsv(savedCodes as Record<string, unknown>[], savedCodeColumns);

    const zipArchive = zipSync({
      'saved_codes.csv': strToU8(savedCodesCsv),
    });

    const file: ExportZipFilePayload = {
      fileName: `Export-${getDateSuffix()}.zip`,
      mimeType: 'application/zip',
      contentBase64: uint8ToBase64(zipArchive),
    };

    return jsonResponse(
      {
        success: true,
        format: 'csv',
        meta,
        file,
      },
      200,
    );
  } catch {
    return jsonResponse(
      {
        success: false,
        error: 'Internal server error',
      },
      500,
    );
  }
});
