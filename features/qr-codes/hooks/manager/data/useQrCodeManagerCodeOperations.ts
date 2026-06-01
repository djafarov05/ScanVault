import { useCallback } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import {
  matchesQrCodeFilter,
  matchesQrCodeSearch,
} from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';
import { getQrCodeCategoryLabel } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { upsertSortedSavedCode } from '@/features/qr-codes/utils/manager/QrCodeManagerCollections';

type UseQrCodeManagerCodeOperationsOptions = {
  compareCodes: (first: SavedCode, second: SavedCode) => number;
  t: (key: string) => string;
};

export function useQrCodeManagerCodeOperations({
  compareCodes,
  t,
}: UseQrCodeManagerCodeOperationsOptions) {
  const codeMatchesSearch = useCallback(
    (code: SavedCode, search: string) =>
      matchesQrCodeSearch(code, search, (category) => getQrCodeCategoryLabel(category, t)),
    [t],
  );
  const codeMatchesFilter = useCallback(
    (code: SavedCode, filter: string) => matchesQrCodeFilter(code, filter),
    [],
  );
  const upsertRemoteCode = useCallback(
    (currentCodes: SavedCode[], code: SavedCode) =>
      upsertSortedSavedCode(currentCodes, code, compareCodes),
    [compareCodes],
  );

  return { codeMatchesFilter, codeMatchesSearch, upsertRemoteCode };
}

export type QrCodeManagerCodeOperations = ReturnType<typeof useQrCodeManagerCodeOperations>;
