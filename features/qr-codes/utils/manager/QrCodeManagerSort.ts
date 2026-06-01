import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import type { SortOrder } from '@/shared/types/Sort';

const parseTimestamp = (value: string): number => {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const FIELD_COMPARATORS: Record<SavedCodeSortField, (a: SavedCode, b: SavedCode) => number> = {
  date: (a, b) => parseTimestamp(a.dateScanned) - parseTimestamp(b.dateScanned),
  title: (a, b) => a.label.localeCompare(b.label),
  category: (a, b) =>
    normalizeQrCodeCategory(a.category).localeCompare(normalizeQrCodeCategory(b.category)),
};

export const compareSavedCodesBySort = (
  a: SavedCode,
  b: SavedCode,
  sortBy: SavedCodeSortField,
  sortOrder: SortOrder,
): number => {
  let comparison = FIELD_COMPARATORS[sortBy](a, b);

  if (comparison === 0) {
    comparison = parseTimestamp(a.dateScanned) - parseTimestamp(b.dateScanned);
  }

  if (comparison === 0) {
    comparison = a.id.localeCompare(b.id);
  }

  return sortOrder === 'asc' ? comparison : -comparison;
};
