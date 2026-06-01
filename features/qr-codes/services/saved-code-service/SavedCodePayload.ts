import { inferSavedCodeType, resolveSavedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeMutationPayload } from '@/features/qr-codes/types/SavedCodePersistence';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isUuid = (value: string): boolean => UUID_PATTERN.test(value);

const normalizeDateTime = (value?: string): string => {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
};

const normalizeLabel = (value?: string): string => {
  return (value || '').trim().slice(0, 100);
};

export const buildSavedCodeMutationPayload = (
  savedCode: SavedCode,
  includeId: boolean,
): SavedCodeMutationPayload => {
  const normalizedDateTime = normalizeDateTime(savedCode.dateScanned);
  const normalizedLabel = normalizeLabel(savedCode.label);
  const normalizedFormat = resolveSavedCodeFormat(savedCode);
  const normalizedType = inferSavedCodeType(normalizedFormat);

  const payload: SavedCodeMutationPayload = {
    data: (savedCode.data || '').trim(),
    label: normalizedLabel,
    category: normalizeQrCodeCategory(savedCode.category),
    type: normalizedType,
    codeFormat: normalizedFormat,
    code_format: normalizedFormat,
    format: normalizedFormat,
    dateScanned: normalizedDateTime,
    createdByAi: savedCode.createdByAi === true,
  };

  if (includeId && isUuid(savedCode.id)) {
    payload.id = savedCode.id;
  }

  return payload;
};

export const extractEdgeErrorMessage = (payload: unknown): string | null => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const maybeError = (payload as { error?: unknown }).error;
  return typeof maybeError === 'string' && maybeError.trim().length > 0 ? maybeError.trim() : null;
};

export const isIdempotentDeleteMessage = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized.length === 0) {
    return false;
  }

  return (
    normalized.includes('already deleted') ||
    normalized.includes('not found') ||
    normalized.includes('does not exist') ||
    normalized.includes('no rows') ||
    normalized.includes('row not found')
  );
};
