import type { SavedCodeRow } from '@/features/qr-codes/types/SavedCodePersistence';
import type {
  SavedCodeFilters,
  SavedCodeSortField,
} from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';

export type SavedCodeListFunctionFilters = {
  category?: SavedCodeFilters['category'];
};

export type SavedCodeListFunctionRequest = {
  limit?: number;
  offset?: number;
  sortBy?: SavedCodeSortField;
  sortDir?: SortOrder;
  search?: string;
  filters?: SavedCodeListFunctionFilters;
};

export type SavedCodeListFunctionResponse = {
  items: SavedCodeRow[];
  totalCount: number;
  hasMore: boolean;
  nextOffset: number | null;
};

export type SavedCodeMutationFunctionResponse =
  | { success: true; item: SavedCodeRow }
  | { success: false; error?: string };

export type SavedCodeCreateManyFunctionResponse =
  | { success: true; items: SavedCodeRow[] }
  | { success: false; error?: string };

export type SavedCodeDeleteFunctionResponse =
  | { success: true }
  | { success: false; error?: string };
