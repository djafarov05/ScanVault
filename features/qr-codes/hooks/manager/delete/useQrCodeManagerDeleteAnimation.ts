import { useCallback, useRef } from 'react';
import type { QrCodeManagerDeleteFlowParams } from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';
import { LIST_ROW_DELETE_DURATION_MS } from '@/shared/constants/listMotion';
import { useQrCodeManagerDeleteCleanup } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeleteCleanup';

type UseQrCodeManagerDeleteAnimationOptions = Pick<
  QrCodeManagerDeleteFlowParams,
  | 'deletingCodeIds'
  | 'isRemoteDataMode'
  | 'queuedEntryAnimationIdsRef'
  | 'remoteCodes'
  | 'remoteSearchCodes'
  | 'savedCodes'
  | 'setAnimatedEntryIds'
  | 'setDeletingCodeIds'
  | 'setFinalizedDeletingCodeIds'
  | 'setPreparedEntryIds'
> & {
  performDeleteCode: (codeId: string) => void;
};

export function useQrCodeManagerDeleteAnimation({
  deletingCodeIds,
  isRemoteDataMode,
  performDeleteCode,
  queuedEntryAnimationIdsRef,
  remoteCodes,
  remoteSearchCodes,
  savedCodes,
  setAnimatedEntryIds,
  setDeletingCodeIds,
  setFinalizedDeletingCodeIds,
  setPreparedEntryIds,
}: UseQrCodeManagerDeleteAnimationOptions) {
  const deleteAnimationTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingDeleteAnimationIdsRef = useRef<Set<string>>(new Set());
  useQrCodeManagerDeleteCleanup({
    deleteAnimationTimersRef,
    deletingCodeIds,
    isRemoteDataMode,
    pendingDeleteAnimationIdsRef,
    remoteCodes,
    remoteSearchCodes,
    savedCodes,
    setDeletingCodeIds,
    setFinalizedDeletingCodeIds,
  });

  const finalizeDeleteCode = useCallback(
    (codeId: string) => {
      if (!pendingDeleteAnimationIdsRef.current.has(codeId)) return;
      pendingDeleteAnimationIdsRef.current.delete(codeId);
      const timer = deleteAnimationTimersRef.current.get(codeId);
      if (timer) {
        clearTimeout(timer);
        deleteAnimationTimersRef.current.delete(codeId);
      }
      setFinalizedDeletingCodeIds((currentIds) =>
        currentIds.includes(codeId) ? currentIds : [...currentIds, codeId],
      );
      performDeleteCode(codeId);
    },
    [performDeleteCode, setFinalizedDeletingCodeIds],
  );

  const handleDeleteCode = useCallback(
    (codeId: string) => {
      if (pendingDeleteAnimationIdsRef.current.has(codeId)) return;
      setAnimatedEntryIds((currentIds) => currentIds.filter((currentId) => currentId !== codeId));
      setPreparedEntryIds((currentIds) => {
        const nextIds = currentIds.filter((currentId) => currentId !== codeId);
        queuedEntryAnimationIdsRef.current = nextIds;
        return nextIds;
      });
      pendingDeleteAnimationIdsRef.current.add(codeId);
      setDeletingCodeIds((currentIds) =>
        currentIds.includes(codeId) ? currentIds : [...currentIds, codeId],
      );
      deleteAnimationTimersRef.current.set(
        codeId,
        setTimeout(() => finalizeDeleteCode(codeId), LIST_ROW_DELETE_DURATION_MS + 48),
      );
    },
    [
      finalizeDeleteCode,
      queuedEntryAnimationIdsRef,
      setAnimatedEntryIds,
      setDeletingCodeIds,
      setPreparedEntryIds,
    ],
  );

  return {
    handleDeleteCode,
    handleDeleteCodeAnimationComplete: finalizeDeleteCode,
  };
}
