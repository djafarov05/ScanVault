import type {
  SavedCodeListFunctionRequest,
  SavedCodeListFunctionResponse,
} from '@/features/qr-codes/types/SavedCodeApiContracts';
import type {
  SavedCodePageQuery,
  SavedCodePageResult,
} from '@/features/qr-codes/types/SavedCodeQuery';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { mapRowToSavedCode } from './SavedCodeMapper';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

const normalizePage = (value?: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.floor(value));
};

const normalizeOffset = (value?: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.floor(value));
};

const normalizeLimit = (value?: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_PAGE_SIZE;
  }
  const normalized = Math.floor(value);
  if (normalized < 1) {
    return DEFAULT_PAGE_SIZE;
  }
  return Math.min(normalized, MAX_PAGE_SIZE);
};

const normalizeCategoryFilter = (value?: string): string => {
  const normalized = (value || '').trim();
  if (!normalized || normalized === 'all') {
    return '';
  }
  return normalizeQrCodeCategory(normalized);
};

const sanitizeSearchTerm = (value?: string): string => {
  return (value || '').replace(/,/g, ' ').trim();
};

export const fetchSavedCodesPageFromDb = async (
  params: SavedCodePageQuery = {},
): Promise<SavedCodePageResult> => {
  const limit = normalizeLimit(params.limit);
  const offset =
    params.offset != null ? normalizeOffset(params.offset) : normalizePage(params.page) * limit;
  const sortBy = params.sortBy || 'date';
  const sortOrder = params.sortOrder || 'desc';
  const search = sanitizeSearchTerm(params.search);
  const normalizedCategory = normalizeCategoryFilter(
    params.filters?.category ?? params.categoryFilter,
  );

  const body: SavedCodeListFunctionRequest = {
    limit,
    offset,
    sortBy,
    sortDir: sortOrder,
  };

  if (search.length > 0) {
    body.search = search;
  }

  if (normalizedCategory.length > 0) {
    body.filters = { category: normalizedCategory };
  }

  const { data, error } = await invokeProtectedSupabaseFunction('list-saved-codes', {
    body,
  });

  if (error) {
    throw new Error(error.message || 'Failed to load saved codes');
  }

  const payload = (data ?? {}) as Partial<SavedCodeListFunctionResponse>;
  const rows = Array.isArray(payload.items) ? payload.items : [];
  const items = rows.map(mapRowToSavedCode);

  const totalCountRaw = payload.totalCount;
  const totalCount =
    typeof totalCountRaw === 'number' && Number.isFinite(totalCountRaw)
      ? totalCountRaw
      : items.length;

  const nextOffsetRaw = payload.nextOffset;
  const nextOffset =
    typeof nextOffsetRaw === 'number' && Number.isFinite(nextOffsetRaw)
      ? Math.max(0, Math.floor(nextOffsetRaw))
      : null;

  const hasMore = typeof payload.hasMore === 'boolean' ? payload.hasMore : nextOffset !== null;

  return {
    items,
    limit,
    offset,
    hasMore,
    nextOffset,
    totalCount,
  };
};
