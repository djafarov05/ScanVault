import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

import { STATE_PERSIST_DEBOUNCE_MS } from '@/shared/constants/App';

type UseDebouncedStoragePersistenceOptions<T> = {
  value: T;
  isInitialized: boolean;
  isMountedRef: MutableRefObject<boolean>;
  persist: (value: T) => Promise<void>;
};

export const useDebouncedStoragePersistence = <T>({
  value,
  isInitialized,
  isMountedRef,
  persist,
}: UseDebouncedStoragePersistenceOptions<T>) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      if (!isMountedRef.current) return;
      void persist(value);
      timerRef.current = null;
    }, STATE_PERSIST_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isInitialized, isMountedRef, persist, value]);

  return timerRef;
};
