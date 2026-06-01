import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SortOrder } from '@/shared/types/Sort';

export type SavedCodeSortField = 'date' | 'title' | 'category';

export type SavedCodeFilters = {
  category?: string;
};

export type SavedCodePageQuery = {
  page?: number;
  limit?: number;
  offset?: number;
  sortBy?: SavedCodeSortField;
  sortOrder?: SortOrder;
  search?: string;
  filters?: SavedCodeFilters;
  categoryFilter?: string;
};

export type SavedCodePageResult = {
  items: SavedCode[];
  limit: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
  totalCount: number;
};
