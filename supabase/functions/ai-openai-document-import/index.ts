import { corsHeaders, json, requireUser } from '../_shared/supabase.ts';
import { callOpenAiJsonObjectWithImage, resolveOpenAiOcrModel } from '../_shared/openai-ocr.ts';
import { buildUserFacingLocalizationInstruction, normalizeLocale } from '../_shared/locale.ts';

type RequestPayload = {
  imageBase64?: string;
  mimeType?: string | null;
  fileName?: string | null;
  locale?: string | null;
  detectedCode?: {
    present?: boolean;
    format?: string | null;
    type?: 'qr' | 'barcode' | null;
  } | null;
};

type ParsedExpenseCandidate = {
  description: string;
  amount: number;
  currency: string | null;
  date: string | null;
  time: string | null;
  documentType: 'receipt' | 'ticket' | 'invoice' | 'booking' | 'other';
  category: string | null;
  confidenceNotes?: string[];
};

type ParsedCodeMetadata = {
  label: string;
  category: string;
} | null;

type ErrorStage =
  | 'validate_input'
  | 'openai_request'
  | 'openai_response_parse'
  | 'normalize_output'
  | 'unexpected';

const allowedExpenseCategories = [
  'groceries',
  'transport',
  'housing',
  'clothing',
  'health',
  'entertainment',
  'travel',
  'education',
  'subscriptions',
  'gifts',
  'kids',
  'pets',
  'auto',
  'taxes',
  'other',
] as const;

const allowedDocumentTypes = ['receipt', 'ticket', 'invoice', 'booking', 'other'] as const;

const allowedCodeCategories = [
  'codeCategories.receipts',
  'codeCategories.loyaltyCards',
  'codeCategories.tickets',
  'codeCategories.other',
] as const;

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const replaceControlCharacters = (value: string): string => {
  return Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127 ? ' ' : character;
  }).join('');
};

const sanitizeText = (value: unknown, maxLength: number): string => {
  return replaceControlCharacters(String(value ?? ''))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
};

const sanitizeBase64 = (value: unknown, maxLength: number): string => {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .slice(0, maxLength);
};

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
};

const parseDetectedCodeHeaders = (req: Request): RequestPayload['detectedCode'] => {
  const present = sanitizeText(req.headers.get('x-detected-code-present'), 12).toLowerCase();
  const type = sanitizeText(req.headers.get('x-detected-code-type'), 20).toLowerCase();

  return {
    present: present === 'true',
    format: sanitizeText(req.headers.get('x-detected-code-format'), 40) || null,
    type: type === 'qr' || type === 'barcode' ? type : null,
  };
};

const parseRequestPayload = async (req: Request): Promise<RequestPayload> => {
  const rawContentType = sanitizeText(req.headers.get('content-type'), 120);
  const contentType = rawContentType.toLowerCase();

  if (contentType.includes('application/json')) {
    return (await req.json()) as RequestPayload;
  }

  const imageBytes = await req.arrayBuffer();
  const mimeType = sanitizeText(contentType.split(';')[0] || 'image/jpeg', 80).toLowerCase();

  return {
    imageBase64: arrayBufferToBase64(imageBytes),
    mimeType: mimeType || 'image/jpeg',
    fileName: sanitizeText(req.headers.get('x-file-name'), 180) || null,
    locale: sanitizeText(req.headers.get('x-locale'), 20) || null,
    detectedCode: parseDetectedCodeHeaders(req),
  };
};

const normalizeExpenseCategory = (value: unknown): string | null => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  if (!normalized) {
    return null;
  }

  return allowedExpenseCategories.includes(normalized as (typeof allowedExpenseCategories)[number])
    ? normalized
    : null;
};

const normalizeDocumentType = (value: unknown): ParsedExpenseCandidate['documentType'] => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  return allowedDocumentTypes.includes(normalized as ParsedExpenseCandidate['documentType'])
    ? (normalized as ParsedExpenseCandidate['documentType'])
    : 'other';
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  '€': 'EUR',
  $: 'USD',
  '£': 'GBP',
  '₹': 'INR',
};

const normalizeCurrency = (value: unknown): string | null => {
  const normalized = String(value ?? '').trim();
  if (!normalized) return null;
  const upper = normalized.toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) return upper;
  return CURRENCY_SYMBOLS[normalized] ?? null;
};

const normalizeDate = (value: unknown): string | null => {
  const normalized = String(value ?? '').trim();
  if (!normalized) {
    return null;
  }

  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }

  const year = Number.parseInt(match[1] || '', 10);
  const month = Number.parseInt(match[2] || '', 10);
  const day = Number.parseInt(match[3] || '', 10);

  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  const currentYear = new Date().getUTCFullYear();
  if (year < currentYear - 1 || year > currentYear + 1) {
    return null;
  }

  return normalized;
};

const normalizeTime = (value: unknown): string | null => {
  const normalized = String(value ?? '').trim();
  if (!normalized) {
    return null;
  }

  const match = normalized.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) {
    return null;
  }

  const hours = Number.parseInt(match[1] || '', 10);
  const minutes = Number.parseInt(match[2] || '', 10);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const normalizeExpenseAmount = (value: unknown): number | null => {
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number.parseFloat(value.replace(',', '.'))
        : Number.NaN;

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return Math.round(parsed * 100) / 100;
};

const normalizeCodeCategory = (value: unknown): string => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  if (!normalized) {
    return 'codeCategories.other';
  }

  const withPrefix = normalized.startsWith('codecategories.')
    ? normalized.replace(/^codecategories\./, 'codeCategories.')
    : `codeCategories.${normalized}`;

  if (allowedCodeCategories.includes(withPrefix as (typeof allowedCodeCategories)[number])) {
    return withPrefix;
  }

  if (/(receipt|invoice|fiscal|bill)/.test(normalized)) {
    return 'codeCategories.receipts';
  }

  if (/(ticket|boarding|flight|gate|seat|reservation|pnr)/.test(normalized)) {
    return 'codeCategories.tickets';
  }

  if (/(loyalty|membership|rewards|points|club|member)/.test(normalized)) {
    return 'codeCategories.loyaltyCards';
  }

  return 'codeCategories.other';
};

const normalizeCodeMetadata = (input: unknown): ParsedCodeMetadata => {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const candidate = input as Record<string, unknown>;
  const category = normalizeCodeCategory(candidate.category);
  const defaultLabelByCategory: Record<string, string> = {
    'codeCategories.receipts': 'Receipt',
    'codeCategories.loyaltyCards': 'Loyalty Card',
    'codeCategories.tickets': 'Ticket',
    'codeCategories.other': 'Saved Code',
  };
  const label = sanitizeText(candidate.label, 100) || defaultLabelByCategory[category] || '';

  if (!label) {
    return null;
  }

  return {
    label,
    category,
  };
};

const normalizeExpenseCandidate = (input: unknown): ParsedExpenseCandidate | null => {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const candidate = input as Record<string, unknown>;
  const description = sanitizeText(candidate.description, 140);
  const amount = normalizeExpenseAmount(candidate.amount);

  if (!description || amount === null) {
    return null;
  }

  const notes = Array.isArray(candidate.confidenceNotes)
    ? candidate.confidenceNotes
        .map((note) => sanitizeText(note, 160))
        .filter((note) => note.length > 0)
        .slice(0, 8)
    : undefined;

  return {
    description,
    amount,
    currency: normalizeCurrency(candidate.currency),
    date: normalizeDate(candidate.date),
    time: normalizeTime(candidate.time),
    documentType: normalizeDocumentType(candidate.documentType),
    category: normalizeExpenseCategory(candidate.category),
    confidenceNotes: notes && notes.length > 0 ? notes : undefined,
  };
};

const toErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

const buildErrorResponse = (
  stage: ErrorStage,
  errorMessage: string,
  status: number,
  details: unknown | null,
) => {
  return json(
    {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: errorMessage,
      stage,
      details,
    },
    status,
  );
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return buildErrorResponse('validate_input', 'Method Not Allowed', 405, {
      method: req.method,
    });
  }

  try {
    try {
      await requireUser(req);
    } catch (error) {
      return buildErrorResponse('validate_input', 'Unauthorized', 401, {
        reason: toErrorMessage(error, 'auth_failed'),
      });
    }

    let body: RequestPayload;
    try {
      body = await parseRequestPayload(req);
    } catch (error) {
      return buildErrorResponse('validate_input', 'Invalid document import request body', 400, {
        reason: toErrorMessage(error, 'invalid_request_body'),
      });
    }

    const imageBase64 = sanitizeBase64(body?.imageBase64, 7_500_000);
    const mimeType = sanitizeText(body?.mimeType || 'image/jpeg', 80).toLowerCase();
    const fileName = sanitizeText(body?.fileName || '', 180);
    const language = normalizeLocale(body?.locale);
    const detectedCode =
      body?.detectedCode && typeof body.detectedCode === 'object'
        ? {
            present: body.detectedCode.present === true,
            format: sanitizeText(body.detectedCode.format, 40) || null,
            type:
              body.detectedCode.type === 'qr' || body.detectedCode.type === 'barcode'
                ? body.detectedCode.type
                : null,
          }
        : { present: false, format: null, type: null };
    const model = sanitizeText(resolveOpenAiOcrModel(), 120);
    const isDebug = Deno.env.get('OPENAI_OCR_DEBUG') === '1';

    const requestSummary = {
      mimeType,
      fileName: fileName || null,
      imageBase64Length: imageBase64.length,
      detectedCodePresent: detectedCode.present,
      detectedCodeFormat: detectedCode.format,
      detectedCodeType: detectedCode.type,
      model,
      debug: isDebug,
    };

    if (!imageBase64) {
      return buildErrorResponse('validate_input', 'imageBase64 is required', 400, requestSummary);
    }

    if (!allowedMimeTypes.has(mimeType)) {
      return buildErrorResponse('validate_input', 'Unsupported mimeType', 400, requestSummary);
    }

    if (!/^[A-Za-z0-9+/=]+$/.test(imageBase64)) {
      return buildErrorResponse('validate_input', 'imageBase64 is not valid base64', 400, {
        ...requestSummary,
        base64Valid: false,
      });
    }

    if (imageBase64.length >= 7_500_000) {
      return buildErrorResponse('validate_input', 'imageBase64 payload is too large', 413, {
        ...requestSummary,
      });
    }

    const systemPrompt =
      `Return valid JSON only. ` +
      `Schema: {"expense":{"description":"string_or_null","amount":0_or_null,"currency":"ISO_or_null","date":"YYYY-MM-DD_or_null","time":"HH:MM_or_null","documentType":"receipt|ticket|invoice|booking|other","category":"allowed_expense_category_or_null","confidenceNotes":["string"]}|null,"codeMetadata":{"label":"string","category":"allowed_code_category"}|null}. ` +
      `Allowed expense categories: ${allowedExpenseCategories.join(', ')}. ` +
      `Allowed document types: ${allowedDocumentTypes.join(', ')}. ` +
      `Allowed code categories: ${allowedCodeCategories.join(', ')}. ` +
      `Machine-readable QR/barcode decoding is handled outside the model by the app. ` +
      `Do not decode, transcribe, search for, or invent QR/barcode data. ` +
      `Do not return a savedCode field. ` +
      `You are parsing a document image. ` +
      `${buildUserFacingLocalizationInstruction(language)} ` +
      `Apply this localization rule to expense.description, confidenceNotes, and codeMetadata.label only. ` +
      `Do not translate category keys, documentType values, currency codes, dates, times, or raw decoded values. ` +
      `Extract one best whole-document expense candidate only. ` +
      `You may lightly clean obvious OCR noise in merchant name, but do not invent unsupported names. ` +
      `Do not choose line-item prices. ` +
      `Do not choose VAT/tax amounts. ` +
      `Do not choose discount/savings amounts. ` +
      `Do not choose loyalty savings as final amount. ` +
      `Prefer the final paid amount for the whole document. ` +
      `If final total is unclear, return expense as null. ` +
      `Detected code from local app scanner: ${detectedCode.present ? `present (${detectedCode.type || 'unknown'} ${detectedCode.format || 'unknown_format'})` : 'none'}. ` +
      `If and only if the local app scanner detected a code, return codeMetadata with one allowed code category for that detected code. ` +
      `Create codeMetadata.label as a short, natural name for the saved item. ` +
      `Use the most specific visible context from the image, such as the issuer, merchant, company, service, event, transport operator, loyalty program, or document purpose. ` +
      `The label should describe what the code is useful for, not the barcode technology itself. ` +
      `Avoid generic technical names unless no meaningful context is visible. ` +
      `Keep it concise, specific, and user-facing. ` +
      `Start user-facing labels and descriptions with a capital letter. ` +
      `Do not modify raw decoded code data. ` +
      `If no local code was detected, return codeMetadata as null.`;

    const promptText =
      `Parse this document image and return only valid JSON matching the required schema. ` +
      `Choose one whole-document expense only, not line items. ` +
      `Prefer merchant/provider name and final paid total. ` +
      `Return expense as null if the total is unclear.`;

    let parsedModelObject: Record<string, unknown>;
    let rawModelResponse: Record<string, unknown>;

    try {
      const result = await callOpenAiJsonObjectWithImage({
        model,
        systemPrompt,
        promptText,
        imageBase64,
        mimeType,
        maxTokens: 1000,
      });
      parsedModelObject = result.parsed;
      rawModelResponse = result.raw;
    } catch (error) {
      const reason = toErrorMessage(error, 'openai_request_failed');
      const stage: ErrorStage = reason.includes('response_parse_failed')
        ? 'openai_response_parse'
        : 'openai_request';

      return buildErrorResponse(stage, reason, 502, {
        ...requestSummary,
      });
    }

    let expense: ParsedExpenseCandidate | null = null;
    let codeMetadata: ParsedCodeMetadata = null;

    try {
      expense = normalizeExpenseCandidate(parsedModelObject.expense);
      codeMetadata = detectedCode.present
        ? normalizeCodeMetadata(parsedModelObject.codeMetadata ?? parsedModelObject.savedCode)
        : null;
    } catch (error) {
      return buildErrorResponse('normalize_output', 'Failed to normalize model output', 500, {
        ...requestSummary,
        reason: toErrorMessage(error, 'normalize_failed'),
      });
    }

    const successResponse: Record<string, unknown> = {
      success: true,
      expense,
      codeMetadata,
      savedCode: null,
      error: null,
      stage: null,
    };

    if (isDebug) {
      successResponse.rawModelResponse = rawModelResponse;
    }

    return json(successResponse, 200);
  } catch (error) {
    return buildErrorResponse('unexpected', 'Unexpected server error', 500, {
      reason: toErrorMessage(error, 'unexpected_error'),
    });
  }
});
