import { useCallback } from 'react';
import type { MutableRefObject } from 'react';

import { inferSavedCodeType, resolveSavedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

import { nowIso, pickNewestTimestamp } from '../../utils/time';

type UseSavedCodeCollectionActionsOptions = {
  isMountedRef: MutableRefObject<boolean>;
  commitSavedCodes: (
    updater: (currentSavedCodes: SavedCode[]) => SavedCode[],
    options?: { animate?: boolean },
  ) => void;
  queueSavedCodeUpsert: (savedCode: SavedCode, updatedAtIso: string) => void;
  queueSavedCodeDelete: (savedCodeId: string, updatedAtIso: string) => void;
};

export const useSavedCodeCollectionActions = ({
  isMountedRef,
  commitSavedCodes,
  queueSavedCodeUpsert,
  queueSavedCodeDelete,
}: UseSavedCodeCollectionActionsOptions) => {
  const addSavedCodes = useCallback(
    async (codes: SavedCode[]): Promise<number> => {
      if (!isMountedRef.current) return 0;

      const timestamp = nowIso();
      const sanitizedCodes = codes
        .map((code) => {
          const codeFormat = resolveSavedCodeFormat(code);
          return {
            ...code,
            data: typeof code.data === 'string' ? code.data.trim() : '',
            label: typeof code.label === 'string' ? code.label.trim() : '',
            codeFormat,
            type: inferSavedCodeType(codeFormat),
            updatedAt: pickNewestTimestamp(code.updatedAt, timestamp),
            deletedAt: null,
          };
        })
        .filter((code) => code.data.length > 0 && code.label.length > 0);

      if (sanitizedCodes.length === 0) {
        return 0;
      }

      commitSavedCodes((currentSavedCodes) => {
        const nextSavedCodes = [...currentSavedCodes];
        for (const savedCode of sanitizedCodes) {
          const existingIndex = nextSavedCodes.findIndex((item) => item.id === savedCode.id);
          if (existingIndex >= 0) {
            nextSavedCodes[existingIndex] = savedCode;
          } else {
            nextSavedCodes.unshift(savedCode);
          }
        }
        return nextSavedCodes;
      });

      for (const savedCode of sanitizedCodes) {
        queueSavedCodeUpsert(savedCode, timestamp);
      }

      return sanitizedCodes.length;
    },
    [commitSavedCodes, isMountedRef, queueSavedCodeUpsert],
  );

  const addSavedCode = useCallback(
    async (code: SavedCode) => {
      await addSavedCodes([code]);
    },
    [addSavedCodes],
  );

  const updateSavedCode = useCallback(
    async (updatedCode: SavedCode) => {
      await addSavedCodes([updatedCode]);
    },
    [addSavedCodes],
  );

  const deleteSavedCode = useCallback(
    async (codeId: string) => {
      if (!isMountedRef.current) return;
      const timestamp = nowIso();

      commitSavedCodes((currentSavedCodes) =>
        currentSavedCodes.filter((savedCode) => savedCode.id !== codeId),
      );
      queueSavedCodeDelete(codeId, timestamp);
    },
    [commitSavedCodes, isMountedRef, queueSavedCodeDelete],
  );

  return {
    addSavedCode,
    addSavedCodes,
    updateSavedCode,
    deleteSavedCode,
  };
};
