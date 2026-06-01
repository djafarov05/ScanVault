import { useCallback, useState } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import type { PendingOcrImportItem } from '../../types';

const normalizeImportId = (importId: string) => String(importId || '').trim();
const normalizeExpectedEntityId = (expectedEntityId?: string | null) =>
  String(expectedEntityId || '').trim() || null;

export const usePendingOcrImports = (isMountedRef: MutableRefObject<boolean>) => {
  const [pendingOcrCodeImports, setPendingOcrCodeImports] = useState<PendingOcrImportItem[]>([]);

  const beginPendingOcrImport = useCallback(
    (importId: string) => {
      if (!isMountedRef.current) return;
      const normalizedImportId = normalizeImportId(importId);
      if (!normalizedImportId) return;

      const pendingItem: PendingOcrImportItem = {
        id: normalizedImportId,
        createdAt: new Date().toISOString(),
        status: 'processing',
        expectedEntityId: null,
      };

      setPendingOcrCodeImports((currentItems) => {
        if (currentItems.some((item) => item.id === normalizedImportId)) {
          return currentItems;
        }
        return [pendingItem, ...currentItems];
      });
    },
    [isMountedRef],
  );

  const markPendingImportReady = useCallback(
    (
      setter: Dispatch<SetStateAction<PendingOcrImportItem[]>>,
      importId: string,
      expectedEntityId?: string | null,
    ) => {
      if (!isMountedRef.current) return;
      const normalizedImportId = normalizeImportId(importId);
      if (!normalizedImportId) return;
      const normalizedExpectedId = normalizeExpectedEntityId(expectedEntityId);

      setter((currentItems) =>
        currentItems.map((item) =>
          item.id === normalizedImportId
            ? {
                ...item,
                status: 'ready',
                expectedEntityId: normalizedExpectedId,
              }
            : item,
        ),
      );
    },
    [isMountedRef],
  );

  const markPendingOcrCodeImportReady = useCallback(
    (importId: string, expectedEntityId?: string | null) => {
      markPendingImportReady(setPendingOcrCodeImports, importId, expectedEntityId);
    },
    [markPendingImportReady],
  );

  const resolvePendingImport = useCallback(
    (setter: Dispatch<SetStateAction<PendingOcrImportItem[]>>, importId: string) => {
      if (!isMountedRef.current) return;
      const normalizedImportId = normalizeImportId(importId);
      if (!normalizedImportId) return;

      setter((currentItems) => currentItems.filter((item) => item.id !== normalizedImportId));
    },
    [isMountedRef],
  );

  const resolvePendingOcrCodeImport = useCallback(
    (importId: string) => {
      resolvePendingImport(setPendingOcrCodeImports, importId);
    },
    [resolvePendingImport],
  );

  const resetPendingOcrImports = useCallback(() => {
    setPendingOcrCodeImports([]);
  }, []);

  return {
    pendingOcrCodeImports,
    beginPendingOcrImport,
    markPendingOcrCodeImportReady,
    resolvePendingOcrCodeImport,
    resetPendingOcrImports,
  };
};
