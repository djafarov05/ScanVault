import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS } from '@/shared/constants/listMotion';

export function useQrCodeManagerPageAppendAnimation(
  disabled: boolean,
  setAnimatedEntryIds: Dispatch<SetStateAction<string[]>>,
) {
  return useCallback(
    (currentCodes: SavedCode[], incomingCodes: SavedCode[]) => {
      if (disabled) return;
      const existingIds = new Set(currentCodes.map((code) => code.id));
      const appendedIds = incomingCodes
        .filter((code) => !existingIds.has(code.id))
        .slice(0, LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS)
        .map((code) => code.id);
      if (appendedIds.length === 0) return;
      setAnimatedEntryIds((currentIds) => {
        const nextIds = new Set(currentIds);
        let changed = false;
        for (const codeId of appendedIds) {
          if (!nextIds.has(codeId)) {
            nextIds.add(codeId);
            changed = true;
          }
        }
        return changed ? Array.from(nextIds) : currentIds;
      });
    },
    [disabled, setAnimatedEntryIds],
  );
}
