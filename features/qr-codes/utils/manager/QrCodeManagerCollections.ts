import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

export const mergeUniqueSavedCodes = (
  current: SavedCode[],
  incoming: SavedCode[],
  replace: boolean,
): SavedCode[] => {
  if (replace) {
    const seen = new Set<string>();
    return incoming.filter((code) => {
      if (seen.has(code.id)) return false;
      seen.add(code.id);
      return true;
    });
  }

  const existingIds = new Set(current.map((code) => code.id));
  return [...current, ...incoming.filter((code) => !existingIds.has(code.id))];
};

export const upsertSortedSavedCode = (
  currentCodes: SavedCode[],
  code: SavedCode,
  compareCodes: (first: SavedCode, second: SavedCode) => number,
): SavedCode[] => {
  const hasExistingCode = currentCodes.some((currentCode) => currentCode.id === code.id);
  const nextCodes = hasExistingCode
    ? currentCodes.map((currentCode) => (currentCode.id === code.id ? code : currentCode))
    : [code, ...currentCodes];
  return [...nextCodes].sort(compareCodes);
};
