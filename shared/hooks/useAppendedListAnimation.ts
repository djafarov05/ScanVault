import { useEffect, useRef } from 'react';
import { LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS } from '@/shared/constants/listMotion';
import type {
  ItemWithId,
  UseAppendedListAnimationOptions,
} from '@/shared/types/AppendedListAnimation';

export function useAppendedListAnimation<T extends ItemWithId>({
  items,
  signature,
  enabled = true,
  maxAnimatedItems = LIST_PAGE_APPEND_ANIMATION_MAX_ITEMS,
  onAppend,
}: UseAppendedListAnimationOptions<T>) {
  const previousIdsRef = useRef<string[] | null>(null);
  const previousSignatureRef = useRef(signature);

  useEffect(() => {
    const nextIds = items.map((item) => item.id);

    if (!enabled) {
      previousIdsRef.current = nextIds;
      previousSignatureRef.current = signature;
      return;
    }

    if (previousSignatureRef.current !== signature) {
      previousSignatureRef.current = signature;
      previousIdsRef.current = nextIds;
      return;
    }

    const previousIds = previousIdsRef.current;
    previousIdsRef.current = nextIds;

    if (previousIds === null || nextIds.length <= previousIds.length) {
      return;
    }

    const isPureAppend = previousIds.every((itemId, index) => nextIds[index] === itemId);
    if (!isPureAppend) {
      return;
    }

    const appendedIds = nextIds.slice(previousIds.length, previousIds.length + maxAnimatedItems);
    if (appendedIds.length > 0) {
      onAppend(appendedIds);
    }
  }, [enabled, items, maxAnimatedItems, onAppend, signature]);
}
