import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

type UseQrCodeManagerDeleteCleanupOptions = {
  deleteAnimationTimersRef: MutableRefObject<Map<string, ReturnType<typeof setTimeout>>>;
  deletingCodeIds: string[];
  isRemoteDataMode: boolean;
  pendingDeleteAnimationIdsRef: MutableRefObject<Set<string>>;
  remoteCodes: SavedCode[];
  remoteSearchCodes: SavedCode[];
  savedCodes: SavedCode[];
  setDeletingCodeIds: Dispatch<SetStateAction<string[]>>;
  setFinalizedDeletingCodeIds: Dispatch<SetStateAction<string[]>>;
};

export function useQrCodeManagerDeleteCleanup({
  deleteAnimationTimersRef,
  deletingCodeIds,
  isRemoteDataMode,
  pendingDeleteAnimationIdsRef,
  remoteCodes,
  remoteSearchCodes,
  savedCodes,
  setDeletingCodeIds,
  setFinalizedDeletingCodeIds,
}: UseQrCodeManagerDeleteCleanupOptions) {
  useEffect(() => {
    if (deletingCodeIds.length === 0) return;
    const sourceCodes = isRemoteDataMode ? [...remoteCodes, ...remoteSearchCodes] : savedCodes;
    const currentCodeIds = new Set(sourceCodes.map((code) => code.id));
    setDeletingCodeIds((currentIds) => {
      const nextIds = currentIds.filter((codeId) => currentCodeIds.has(codeId));
      if (nextIds.length !== currentIds.length) {
        for (const codeId of currentIds) {
          if (!currentCodeIds.has(codeId)) {
            pendingDeleteAnimationIdsRef.current.delete(codeId);
            const timer = deleteAnimationTimersRef.current.get(codeId);
            if (timer) {
              clearTimeout(timer);
              deleteAnimationTimersRef.current.delete(codeId);
            }
          }
        }
      }
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
    setFinalizedDeletingCodeIds((currentIds) => {
      const nextIds = currentIds.filter((codeId) => currentCodeIds.has(codeId));
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
  }, [
    deleteAnimationTimersRef,
    deletingCodeIds.length,
    isRemoteDataMode,
    pendingDeleteAnimationIdsRef,
    remoteCodes,
    remoteSearchCodes,
    savedCodes,
    setDeletingCodeIds,
    setFinalizedDeletingCodeIds,
  ]);

  useEffect(
    () => () => {
      for (const timer of deleteAnimationTimersRef.current.values()) clearTimeout(timer);
      deleteAnimationTimersRef.current.clear();
      pendingDeleteAnimationIdsRef.current.clear();
    },
    [deleteAnimationTimersRef, pendingDeleteAnimationIdsRef],
  );
}
