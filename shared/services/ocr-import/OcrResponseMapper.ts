import type {
  OpenAiDocumentImportCodeMetadata,
  OpenAiDocumentImportExpense,
  OpenAiDocumentImportResponse,
} from '@/shared/services/ocr-import/OpenAiDocumentImportTypes';
import { sanitizeText } from '@/shared/utils/Text';

const VALID_DOCUMENT_TYPES = new Set(['receipt', 'ticket', 'invoice', 'booking']);

const normalizeExpense = (input: unknown): OpenAiDocumentImportExpense | null => {
  if (!input || typeof input !== 'object') return null;

  const candidate = input as Record<string, unknown>;
  const description = sanitizeText(candidate.description, 140);
  const amount =
    typeof candidate.amount === 'number'
      ? candidate.amount
      : typeof candidate.amount === 'string'
        ? Number.parseFloat(candidate.amount.replace(',', '.'))
        : Number.NaN;

  if (!description || !Number.isFinite(amount) || amount <= 0) return null;

  const normalizedDocumentType = String(candidate.documentType ?? '')
    .trim()
    .toLowerCase();
  const documentType: OpenAiDocumentImportExpense['documentType'] = VALID_DOCUMENT_TYPES.has(
    normalizedDocumentType,
  )
    ? (normalizedDocumentType as OpenAiDocumentImportExpense['documentType'])
    : 'other';

  const notes = Array.isArray(candidate.confidenceNotes)
    ? candidate.confidenceNotes
        .map((item) => sanitizeText(item, 160))
        .filter((item) => item.length > 0)
        .slice(0, 8)
    : undefined;

  return {
    description,
    amount: Math.round(amount * 100) / 100,
    currency: sanitizeText(candidate.currency, 12).toUpperCase() || null,
    date: sanitizeText(candidate.date, 20) || null,
    time: sanitizeText(candidate.time, 10) || null,
    documentType,
    category: sanitizeText(candidate.category, 60).toLowerCase() || null,
    confidenceNotes: notes && notes.length > 0 ? notes : undefined,
  };
};

const normalizeCodeMetadata = (input: unknown): OpenAiDocumentImportCodeMetadata | null => {
  if (!input || typeof input !== 'object') return null;

  const candidate = input as Record<string, unknown>;
  const label = sanitizeText(candidate.label, 100);
  if (!label) return null;

  return {
    label,
    category: sanitizeText(candidate.category, 80) || 'codeCategories.other',
  };
};

export const normalizeEdgeResponse = (payload: unknown): OpenAiDocumentImportResponse => {
  if (!payload || typeof payload !== 'object') {
    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: 'Invalid edge response payload',
      stage: 'edge_response_shape',
    };
  }

  const candidate = payload as Record<string, unknown>;

  if (candidate.success !== true) {
    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: sanitizeText(candidate.error, 280) || 'Document import request failed',
      stage: sanitizeText(candidate.stage, 80) || 'edge_failed',
    };
  }

  return {
    success: true,
    expense: normalizeExpense(candidate.expense),
    codeMetadata: normalizeCodeMetadata(candidate.codeMetadata ?? candidate.savedCode),
    savedCode: null,
    error: null,
    stage: null,
    rawModelResponse: candidate.rawModelResponse,
  };
};
