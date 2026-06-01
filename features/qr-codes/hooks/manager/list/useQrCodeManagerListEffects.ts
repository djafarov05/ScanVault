import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { QrCodeManagerBackfillState } from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';

type UseQrCodeManagerListEffectsOptions = {
  activeDeleteBackfillRef: MutableRefObject<QrCodeManagerBackfillState | null>;
  animatedEntryIds: string[];
  displayedCodes: SavedCode[];
  isDeleteBackfillLoading: boolean;
  isRemoteDataMode: boolean;
  localError: string | null;
  preparedEntryIds: string[];
  queuedEntryAnimationIdsRef: MutableRefObject<string[]>;
  savedCodes: SavedCode[];
  setAnimatedEntryIds: Dispatch<SetStateAction<string[]>>;
  setIsDeleteBackfillLoading: Dispatch<SetStateAction<boolean>>;
  setPreparedEntryIds: Dispatch<SetStateAction<string[]>>;
  shouldAnimateCode: (code: SavedCode) => boolean;
};

export function useQrCodeManagerListEffects({
  activeDeleteBackfillRef,
  animatedEntryIds,
  displayedCodes,
  isDeleteBackfillLoading,
  isRemoteDataMode,
  localError,
  preparedEntryIds,
  queuedEntryAnimationIdsRef,
  savedCodes,
  setAnimatedEntryIds,
  setIsDeleteBackfillLoading,
  setPreparedEntryIds,
  shouldAnimateCode,
}: UseQrCodeManagerListEffectsOptions) {
  useEffect(() => {
    if (!isDeleteBackfillLoading || !isRemoteDataMode) return;
    if (displayedCodes.length > 0 || localError) {
      activeDeleteBackfillRef.current = null;
      setIsDeleteBackfillLoading(false);
    }
  }, [
    activeDeleteBackfillRef,
    displayedCodes.length,
    isDeleteBackfillLoading,
    isRemoteDataMode,
    localError,
    setIsDeleteBackfillLoading,
  ]);

  useEffect(() => {
    if (animatedEntryIds.length === 0 && preparedEntryIds.length === 0) return;
    const eligibleIds = new Set(
      savedCodes.filter((code) => shouldAnimateCode(code)).map((code) => code.id),
    );
    const visibleIds = new Set(displayedCodes.map((code) => code.id));
    const retainVisibleId = (codeId: string) => eligibleIds.has(codeId) || visibleIds.has(codeId);
    setAnimatedEntryIds((currentIds) => {
      const nextIds = currentIds.filter(retainVisibleId);
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
    setPreparedEntryIds((currentIds) => {
      const nextIds = currentIds.filter(retainVisibleId);
      queuedEntryAnimationIdsRef.current = nextIds;
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
  }, [
    animatedEntryIds.length,
    displayedCodes,
    preparedEntryIds.length,
    queuedEntryAnimationIdsRef,
    savedCodes,
    setAnimatedEntryIds,
    setPreparedEntryIds,
    shouldAnimateCode,
  ]);
}
