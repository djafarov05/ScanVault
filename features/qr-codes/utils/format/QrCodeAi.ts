import { buildSuggestedCodeLabel } from '@/features/qr-codes/utils/format/QrLabel';
import { invokeAiFunction } from '@/shared/utils/AiClient';
import type {
  BatchCodeAIResult,
  BatchCodeCategory,
  BatchCodeScanInput,
  QrCodeLabelFunctionRequest,
  QrCodeLabelFunctionRequestItem,
  QrCodeLabelFunctionResponse,
} from '@/features/qr-codes/types/QrCodeAi';
import {
  inferSavedCodeType,
  normalizeScannedCodeFormat,
} from '@/features/qr-codes/types/CodeFormat';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { sanitizeText } from '@/shared/utils/Text';
export type {
  BatchCodeAIResult,
  BatchCodeCategory,
  BatchCodeScanInput,
} from '@/features/qr-codes/types/QrCodeAi';

const CODE_CATEGORY_FALLBACK_LABEL: Record<BatchCodeCategory, string> = {
  receipts: 'Receipt',
  loyaltyCards: 'Loyalty Card',
  tickets: 'Ticket',
  other: 'Saved Code',
};

// This AI-assisted saved-code labeling flow was implemented with GPT Codex-5.3 assistance (2026-04-11).
// Prompt: "Build a safe batch labeling flow for scanned QR/barcode records with local fallback labels and canonical saved-code categories."
// The result was reviewed  and manually adjusted.
const COMPACT_CATEGORY_MAP: Partial<Record<string, BatchCodeCategory>> = {
  receipt: 'receipts',
  receipts: 'receipts',
  loyaltycard: 'loyaltyCards',
  loyaltycards: 'loyaltyCards',
  ticket: 'tickets',
  tickets: 'tickets',
};

type CategoryHintRule = { category: BatchCodeCategory; hints: string[] };

const AI_CATEGORY_HINT_RULES: CategoryHintRule[] = [
  {
    category: 'tickets',
    hints: [
      'ticket',
      'boarding',
      'boarding pass',
      'flight',
      'airline',
      'train',
      'bus',
      'transit',
      'travel',
      'event',
      'concert',
      'cinema',
      'movie',
      'reservation',
      'booking',
      'pass',
      'admission',
      'entry',
    ],
  },
  {
    category: 'loyaltyCards',
    hints: [
      'loyalty',
      'member',
      'membership',
      'rewards',
      'reward',
      'points',
      'club',
      'customer',
      'card',
    ],
  },
  {
    category: 'receipts',
    hints: [
      'receipt',
      'invoice',
      'bill',
      'payment',
      'purchase',
      'order',
      'transaction',
      'tax',
      'vat',
      'merchant',
    ],
  },
];

const LOCAL_CATEGORY_HINT_RULES: CategoryHintRule[] = [
  {
    category: 'tickets',
    hints: [
      'ticket',
      'boarding',
      'flight',
      'train',
      'bus',
      'gate',
      'seat',
      'event',
      'ticketmaster',
      'eventbrite',
      'cinema',
      'movie',
      'concert',
      'admit',
      'reservation',
      'booking',
      'pkpass',
    ],
  },
  {
    category: 'loyaltyCards',
    hints: [
      'loyalty',
      'member',
      'membership',
      'rewards',
      'points',
      'club',
      'wallet',
      'passbook',
      'customer id',
    ],
  },
  {
    category: 'receipts',
    hints: [
      'receipt',
      'invoice',
      'subtotal',
      'total',
      'tax',
      'vat',
      'merchant',
      'order',
      'transaction',
    ],
  },
];

const matchByHints = (value: string, rules: CategoryHintRule[]): BatchCodeCategory | null =>
  rules.find((r) => r.hints.some((h) => value.includes(h)))?.category ?? null;

const sanitizeCodeLabel = (value: string): string => sanitizeText(value, 100);

function normalizeCodeCategory(value: unknown): BatchCodeCategory {
  if (typeof value !== 'string') return 'other';

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/^codecategories\./, '');
  const compact = normalized.replace(/[\s_-]+/g, '');

  const exactMatch = COMPACT_CATEGORY_MAP[compact];
  if (exactMatch) return exactMatch;

  return matchByHints(normalized, AI_CATEGORY_HINT_RULES) ?? normalizeQrCodeCategory(value);
}

function inferCodeCategoryLocally(data: string): BatchCodeCategory {
  return matchByHints(data.toLowerCase(), LOCAL_CATEGORY_HINT_RULES) ?? 'other';
}

export function inferScannedCodeType(data: string, detectedType?: string): 'qr' | 'barcode' {
  const detectedFormat = normalizeScannedCodeFormat(detectedType);
  if (detectedFormat) {
    return inferSavedCodeType(detectedFormat);
  }

  const normalizedType = (detectedType || '').toLowerCase();
  const scannerSaysQR = normalizedType.includes('qr');
  const scannerSaysBarcode = normalizedType.length > 0 && !scannerSaysQR;
  const looksLikeQRSpecialPayload =
    /^(WIFI:|BEGIN:VCARD|MECARD:|MATMSG:|SMSTO:|MAILTO:|TEL:|GEO:|OTPAUTH:)/i.test(data);
  const looksLikeQRPayload =
    looksLikeQRSpecialPayload || data.includes('://') || data.includes('{') || data.includes('[');

  if (scannerSaysQR || (!scannerSaysBarcode && looksLikeQRPayload)) {
    return 'qr';
  }

  return 'barcode';
}

function normalizeAiResponseItem(
  item: unknown,
  fallback: BatchCodeAIResult,
  input: { data: string; detectedType?: string },
): BatchCodeAIResult {
  const raw = item as Record<string, unknown>;
  const type =
    raw?.type === 'qr' || raw?.type === 'barcode'
      ? (raw.type as 'qr' | 'barcode')
      : inferScannedCodeType(input.data, input.detectedType);
  return {
    label: sanitizeCodeLabel(String(raw?.label || '')) || fallback.label,
    category: normalizeCodeCategory(raw?.category),
    type,
  };
}

function deduplicateLabels(results: BatchCodeAIResult[]): BatchCodeAIResult[] {
  const counts: Record<string, number> = {};
  return results.map((result) => {
    const key = result.label.toLowerCase();
    counts[key] = (counts[key] || 0) + 1;
    return counts[key] === 1
      ? result
      : { ...result, label: `${result.label} (${counts[key]})`.slice(0, 100) };
  });
}

function buildLocalBatchCodeResult(entry: BatchCodeScanInput): BatchCodeAIResult {
  const type = inferScannedCodeType(entry.data, entry.detectedType);
  const category = inferCodeCategoryLocally(entry.data);
  const label = sanitizeCodeLabel(
    buildSuggestedCodeLabel({
      rawData: entry.data,
      categoryLabel: CODE_CATEGORY_FALLBACK_LABEL[category],
    }),
  );

  return {
    label: label || CODE_CATEGORY_FALLBACK_LABEL[category],
    category,
    type,
  };
}

export async function labelBatchCodesWithAI(
  inputs: BatchCodeScanInput[],
  locale?: string,
): Promise<BatchCodeAIResult[]> {
  const preparedInputs = inputs
    .map((entry) => ({
      data: typeof entry?.data === 'string' ? entry.data.trim() : '',
      detectedType: entry?.detectedType,
    }))
    .filter((entry) => entry.data.length > 0);

  if (preparedInputs.length === 0) return [];

  const localFallback = preparedInputs.map(buildLocalBatchCodeResult);

  const requestItems: QrCodeLabelFunctionRequestItem[] = preparedInputs.map((entry, index) => ({
    id: String(index),
    data: entry.data,
    type: inferScannedCodeType(entry.data, entry.detectedType),
  }));

  const result = await invokeAiFunction<QrCodeLabelFunctionRequest, QrCodeLabelFunctionResponse>(
    'ai-qr-codes-label',
    { items: requestItems, locale },
  );

  if (!result.ok || result.data?.success !== true || !Array.isArray(result.data.items)) {
    return localFallback;
  }

  try {
    const indexedResults = new Map<number, BatchCodeAIResult>();
    for (const item of result.data.items) {
      const index = typeof item?.id === 'string' && /^\d+$/.test(item.id) ? Number(item.id) : -1;
      if (index >= 0 && index < preparedInputs.length) {
        indexedResults.set(
          index,
          normalizeAiResponseItem(item, localFallback[index]!, preparedInputs[index]!),
        );
      }
    }

    return deduplicateLabels(
      preparedInputs.map((_, i) => indexedResults.get(i) ?? localFallback[i]!),
    );
  } catch {
    return localFallback;
  }
}
