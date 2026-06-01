import { inferSavedCodeType, resolveSavedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeRow } from '@/features/qr-codes/types/SavedCodePersistence';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import type { Json } from '@/supabase/database.types';

const metadataToObject = (metadata: Json | null): Record<string, unknown> => {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return {};
  }
  return metadata as Record<string, unknown>;
};

const normalizeIsoDateTime = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  const isoCandidate = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T00:00:00.000Z` : trimmed;

  const parsed = new Date(isoCandidate);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
};

export const mapRowToSavedCode = (row: SavedCodeRow): SavedCode => {
  const metadata = metadataToObject(row.metadata);
  const normalizedFormat = resolveSavedCodeFormat({
    code_format:
      row.code_format ||
      (typeof metadata.code_format === 'string' ? metadata.code_format : undefined),
    type: row.type,
    data: row.data,
  });
  const metadataDate = normalizeIsoDateTime(metadata.client_date_scanned_iso);
  const scannedDate = normalizeIsoDateTime(row.date_scanned);
  const createdAt = normalizeIsoDateTime(row.created_at);
  const updatedAt = normalizeIsoDateTime(row.updated_at);

  return {
    id: row.id,
    data: row.data || '',
    label: row.label || '',
    category: normalizeQrCodeCategory(row.category),
    type: inferSavedCodeType(normalizedFormat),
    codeFormat: normalizedFormat,
    dateScanned: metadataDate || scannedDate || createdAt || new Date(0).toISOString(),
    updatedAt: updatedAt || createdAt || scannedDate || new Date(0).toISOString(),
    createdByAi: row.created_by_ai === true,
  };
};
