export const QR_CODE_CATEGORIES = ['receipts', 'loyaltyCards', 'tickets', 'other'] as const;

export type SavedCodeCategory = (typeof QR_CODE_CATEGORIES)[number];

const CODE_CATEGORY_PREFIX = 'codeCategories.';
const DEFAULT_CODE_CATEGORY: SavedCodeCategory = 'other';

// This saved-code category normalization logic was implemented with GPT Codex-5.3 assistance (2026-03-17).
// Prompt: "Fix Scan Vault category filtering and search by using one canonical category model while keeping legacy stored values compatible."
// The result was reviewed  and manually adjusted.
const CATEGORY_BY_COMPACT_VALUE: Record<string, SavedCodeCategory> = {
  receipt: 'receipts',
  receipts: 'receipts',
  loyalty: 'loyaltyCards',
  loyaltycard: 'loyaltyCards',
  loyaltycards: 'loyaltyCards',
  membercard: 'loyaltyCards',
  membershipcard: 'loyaltyCards',
  rewardcard: 'loyaltyCards',
  rewardscard: 'loyaltyCards',
  ticket: 'tickets',
  tickets: 'tickets',
  other: 'other',
};

const compactCategoryValue = (value: string): string =>
  value
    .trim()
    .replace(/^codeCategories\./i, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[\s_-]+/g, '')
    .toLowerCase();

export const isQrCodeCategory = (value: unknown): value is SavedCodeCategory => {
  return typeof value === 'string' && QR_CODE_CATEGORIES.includes(value as SavedCodeCategory);
};

export const normalizeQrCodeCategory = (value: unknown): SavedCodeCategory => {
  if (typeof value !== 'string') {
    return DEFAULT_CODE_CATEGORY;
  }

  const compact = compactCategoryValue(value);
  return CATEGORY_BY_COMPACT_VALUE[compact] || DEFAULT_CODE_CATEGORY;
};

export const getQrCodeCategoryTranslationKey = (category: unknown): string => {
  return `${CODE_CATEGORY_PREFIX}${normalizeQrCodeCategory(category)}`;
};

export const toQrCodeCategoryKey = (value: string): string => {
  return getQrCodeCategoryTranslationKey(value);
};

export const getQrCodeCategoryLabel = (category: unknown, t: (key: string) => string): string => {
  const key = getQrCodeCategoryTranslationKey(category);
  const translated = t(key);
  if (translated !== key) {
    return translated;
  }

  return normalizeQrCodeCategory(category);
};

export const getQrCodeCategorySearchTexts = (
  category: unknown,
  t: (key: string) => string,
): string[] => {
  const normalized = normalizeQrCodeCategory(category);
  const spaced = normalized.replace(/([a-z])([A-Z])/g, '$1 $2');
  const translated = getQrCodeCategoryLabel(normalized, t);
  const key = getQrCodeCategoryTranslationKey(normalized);

  return [normalized, spaced, translated, key, key.replace(CODE_CATEGORY_PREFIX, '')]
    .map((value) => value.trim().toLowerCase())
    .filter((value, index, values) => value.length > 0 && values.indexOf(value) === index);
};
