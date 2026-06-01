import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import {
  getQrCodeCategorySearchTexts,
  normalizeQrCodeCategory,
} from '@/features/qr-codes/utils/format/QrCodeCategories';

export const QR_CODE_MANAGER_FILTERS = ['all', 'receipts', 'loyaltyCards', 'tickets', 'other'];

// This filter/search logic was refactored with GPT Codex-5.3 assistance (2026-03-18).
// Prompt: "Make category tabs and search work together for canonical and legacy saved-code categories."
// The result was reviewed  and manually adjusted.
const normalizeSearchText = (value: string): string => value.trim().toLowerCase();

export const matchesQrCodeFilter = (code: SavedCode, filter: string): boolean => {
  if (filter === 'all') {
    return true;
  }

  return normalizeQrCodeCategory(code.category) === normalizeQrCodeCategory(filter);
};

export const matchesQrCodeSearch = (
  code: SavedCode,
  search: string,
  resolveCategoryText: (category: string) => string,
): boolean => {
  const query = normalizeSearchText(search);
  const compactQuery = query.replace(/\s+/g, '');
  const normalizedCategory = normalizeQrCodeCategory(code.category);
  const categoryTexts = getQrCodeCategorySearchTexts(normalizedCategory, resolveCategoryText);

  return (
    code.label.toLowerCase().includes(query) ||
    code.data.toLowerCase().includes(query) ||
    categoryTexts.some(
      (categoryText) =>
        categoryText.includes(query) ||
        (compactQuery.length > 0 && categoryText.replace(/\s+/g, '').includes(compactQuery)),
    )
  );
};

export const getPreselectedCategoryForFilter = (filter: string): string => {
  if (filter === 'all') {
    return 'receipts';
  }

  return normalizeQrCodeCategory(filter);
};
