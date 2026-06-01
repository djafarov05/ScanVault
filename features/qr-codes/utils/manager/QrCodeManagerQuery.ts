import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';

type QrCodeManagerBaseSignatureInput = {
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
  categoryFilter: string;
};

type QrCodeManagerSearchSignatureInput = QrCodeManagerBaseSignatureInput & {
  search: string;
};

export const createRemoteBaseSignature = ({
  sortBy,
  sortOrder,
  categoryFilter,
}: QrCodeManagerBaseSignatureInput): string => {
  return JSON.stringify({
    sortBy,
    sortOrder,
    categoryFilter,
  });
};

export const createRemoteSearchSignature = ({
  sortBy,
  sortOrder,
  search,
  categoryFilter,
}: QrCodeManagerSearchSignatureInput): string => {
  return JSON.stringify({
    sortBy,
    sortOrder,
    search,
    categoryFilter,
  });
};
