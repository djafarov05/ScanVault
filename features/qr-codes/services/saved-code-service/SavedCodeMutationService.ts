import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type {
  SavedCodeCreateManyFunctionResponse,
  SavedCodeDeleteFunctionResponse,
} from '@/features/qr-codes/types/SavedCodeApiContracts';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
import { mapRowToSavedCode } from './SavedCodeMapper';
import {
  buildSavedCodeMutationPayload,
  extractEdgeErrorMessage,
  isIdempotentDeleteMessage,
  isUuid,
} from './SavedCodePayload';

export const upsertManySavedCodesInDb = async (savedCodes: SavedCode[]): Promise<SavedCode[]> => {
  if (savedCodes.length === 0) {
    return [];
  }

  const payload = savedCodes.map((savedCode) => buildSavedCodeMutationPayload(savedCode, true));

  const { data, error } = await invokeProtectedSupabaseFunction('qr-codes-upsert-many', {
    body: { savedCodes: payload },
  });

  if (error) throw new Error(error.message || 'Failed to upsert codes');

  const response = (data ?? {}) as Partial<SavedCodeCreateManyFunctionResponse>;
  if (response.success !== true) {
    throw new Error(extractEdgeErrorMessage(data) || 'Failed to upsert codes');
  }

  const rows = Array.isArray(response.items) ? response.items : [];
  return rows
    .map(mapRowToSavedCode)
    .sort((a, b) => new Date(b.dateScanned).getTime() - new Date(a.dateScanned).getTime());
};

export const deleteManySavedCodesInDb = async (savedCodeIds: string[]): Promise<void> => {
  const normalizedIds = savedCodeIds.filter((savedCodeId) => isUuid(savedCodeId));
  if (normalizedIds.length === 0) return;

  const { data, error } = await invokeProtectedSupabaseFunction('qr-codes-delete-many', {
    body: { savedCodeIds: normalizedIds },
  });

  if (error) {
    const edgeErrorMessage = extractEdgeErrorMessage(data);
    const detailsMessage =
      typeof (error as { details?: unknown }).details === 'string'
        ? (error as { details: string }).details
        : null;

    if (
      isIdempotentDeleteMessage(error.message) ||
      isIdempotentDeleteMessage(detailsMessage) ||
      isIdempotentDeleteMessage(edgeErrorMessage)
    ) {
      return;
    }

    throw new Error(error.message || edgeErrorMessage || 'Failed to delete codes');
  }

  const response = (data ?? {}) as Partial<SavedCodeDeleteFunctionResponse>;
  if (response.success !== true) {
    const edgeErrorMessage = extractEdgeErrorMessage(data);
    if (isIdempotentDeleteMessage(edgeErrorMessage)) {
      return;
    }

    throw new Error(edgeErrorMessage || 'Failed to delete codes');
  }
};

export const clearAllSavedCodesInDb = async (): Promise<void> => {
  const { data, error } = await invokeProtectedSupabaseFunction('qr-codes-clear', {
    body: {},
  });

  if (error) throw new Error(error.message || 'Failed to clear codes');

  const response = (data ?? {}) as Partial<SavedCodeDeleteFunctionResponse>;
  if (response.success !== true) {
    throw new Error(extractEdgeErrorMessage(data) || 'Failed to clear codes');
  }
};
