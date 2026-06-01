import { useCallback, useMemo, useState } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

export function useQrCodeManagerDeletingState() {
  const [deletingCodeIds, setDeletingCodeIds] = useState<string[]>([]);
  const [finalizedDeletingCodeIds, setFinalizedDeletingCodeIds] = useState<string[]>([]);
  const deletingCodeIdSet = useMemo(() => new Set(deletingCodeIds), [deletingCodeIds]);
  const finalizedDeletingCodeIdSet = useMemo(
    () => new Set(finalizedDeletingCodeIds),
    [finalizedDeletingCodeIds],
  );
  const excludeFinalizedDeletingCodes = useCallback(
    (items: SavedCode[]) => {
      if (finalizedDeletingCodeIdSet.size === 0) return items;
      return items.filter((code) => !finalizedDeletingCodeIdSet.has(code.id));
    },
    [finalizedDeletingCodeIdSet],
  );

  return {
    deletingCodeIdSet,
    deletingCodeIds,
    excludeFinalizedDeletingCodes,
    setDeletingCodeIds,
    setFinalizedDeletingCodeIds,
  };
}
