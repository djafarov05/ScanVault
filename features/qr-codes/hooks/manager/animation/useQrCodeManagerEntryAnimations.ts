import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { ENTRY_ANIMATION_MAX_CODE_AGE_MS } from '@/features/qr-codes/utils/manager/QrCodeManagerConstants';
import {
  matchesQrCodeFilter,
  matchesQrCodeSearch,
} from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';
import { getQrCodeCategoryLabel } from '@/features/qr-codes/utils/format/QrCodeCategories';

type UseQrCodeManagerEntryAnimationsOptions = {
  animateCodeIds?: string;
  animationToken?: string;
  effectiveSearchQuery: string;
  isLoading: boolean;
  isRemoteDataMode: boolean;
  savedCodes: SavedCode[];
  selectedFilter: string;
  t: (key: string) => string;
};

export function useQrCodeManagerEntryAnimations({
  animateCodeIds,
  animationToken,
  effectiveSearchQuery,
  isLoading,
  isRemoteDataMode,
  savedCodes,
  selectedFilter,
  t,
}: UseQrCodeManagerEntryAnimationsOptions) {
  const [preparedEntryIds, setPreparedEntryIds] = useState<string[]>([]);
  const [animatedEntryIds, setAnimatedEntryIds] = useState<string[]>([]);
  const providerEntryAnimationIdsRef = useRef<Set<string>>(
    new Set(savedCodes.map((code) => code.id)),
  );
  const hasEntryAnimationBaselineRef = useRef(false);
  const isManagerFocusedRef = useRef(false);
  const queuedEntryAnimationIdsRef = useRef<string[]>([]);
  const pendingFocusAnimationFrameRef = useRef<number | null>(null);
  const consumedAnimationTokenRef = useRef<string | null>(null);

  const codeMatchesSearch = useCallback(
    (code: SavedCode, search: string) =>
      matchesQrCodeSearch(code, search, (category) => getQrCodeCategoryLabel(category, t)),
    [t],
  );
  const shouldAnimateCodeInCurrentList = useCallback(
    (code: SavedCode) => {
      if (!matchesQrCodeFilter(code, selectedFilter)) return false;
      if (effectiveSearchQuery.length > 0 && !codeMatchesSearch(code, effectiveSearchQuery)) {
        return false;
      }
      const scannedAt = Date.parse(code.dateScanned);
      return (
        Number.isFinite(scannedAt) &&
        Math.abs(Date.now() - scannedAt) <= ENTRY_ANIMATION_MAX_CODE_AGE_MS
      );
    },
    [codeMatchesSearch, effectiveSearchQuery, selectedFilter],
  );
  const queueEntryAnimations = useCallback((codeIds: string[]) => {
    if (codeIds.length === 0) return;
    const nextIds = new Set(queuedEntryAnimationIdsRef.current);
    const previousSize = nextIds.size;
    codeIds.forEach((codeId) => nextIds.add(codeId));
    if (nextIds.size !== previousSize) {
      queuedEntryAnimationIdsRef.current = Array.from(nextIds);
      setPreparedEntryIds(queuedEntryAnimationIdsRef.current);
    }
  }, []);
  const activateEntryAnimations = useCallback((codeIds: string[]) => {
    if (codeIds.length === 0) return;
    const activeIds = new Set(codeIds);
    setPreparedEntryIds((currentIds) => {
      const nextIds = currentIds.filter((codeId) => !activeIds.has(codeId));
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
    queuedEntryAnimationIdsRef.current = queuedEntryAnimationIdsRef.current.filter(
      (codeId) => !activeIds.has(codeId),
    );
    setAnimatedEntryIds((currentIds) => {
      const nextIds = new Set(currentIds);
      let changed = false;
      for (const codeId of codeIds) {
        if (!nextIds.has(codeId)) {
          nextIds.add(codeId);
          changed = true;
        }
      }
      return changed ? Array.from(nextIds) : currentIds;
    });
  }, []);
  const completeEntryAnimation = useCallback((codeId: string) => {
    setAnimatedEntryIds((currentIds) => {
      if (!currentIds.includes(codeId)) return currentIds;
      return currentIds.filter((currentId) => currentId !== codeId);
    });
    setPreparedEntryIds((currentIds) => {
      if (!currentIds.includes(codeId)) return currentIds;
      return currentIds.filter((currentId) => currentId !== codeId);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (pendingFocusAnimationFrameRef.current !== null) {
        cancelAnimationFrame(pendingFocusAnimationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const nextProviderIds = new Set(savedCodes.map((code) => code.id));
    if (!hasEntryAnimationBaselineRef.current) {
      providerEntryAnimationIdsRef.current = nextProviderIds;
      hasEntryAnimationBaselineRef.current = true;
      return;
    }
    if (isRemoteDataMode) {
      providerEntryAnimationIdsRef.current = nextProviderIds;
      return;
    }
    const addedVisibleCodeIds = savedCodes
      .filter(
        (code) =>
          !providerEntryAnimationIdsRef.current.has(code.id) &&
          shouldAnimateCodeInCurrentList(code),
      )
      .map((code) => code.id);
    providerEntryAnimationIdsRef.current = nextProviderIds;
    if (isManagerFocusedRef.current) activateEntryAnimations(addedVisibleCodeIds);
    else queueEntryAnimations(addedVisibleCodeIds);
  }, [
    activateEntryAnimations,
    isLoading,
    isRemoteDataMode,
    queueEntryAnimations,
    savedCodes,
    shouldAnimateCodeInCurrentList,
  ]);

  useEffect(() => {
    if (typeof animateCodeIds !== 'string' || typeof animationToken !== 'string') return;
    if (consumedAnimationTokenRef.current === animationToken) return;
    consumedAnimationTokenRef.current = animationToken;
    const incomingIds = animateCodeIds
      .split(',')
      .map((codeId) => codeId.trim())
      .filter(Boolean);
    queueEntryAnimations(incomingIds);
    if (!isManagerFocusedRef.current || incomingIds.length === 0) return;
    pendingFocusAnimationFrameRef.current = requestAnimationFrame(() => {
      pendingFocusAnimationFrameRef.current = requestAnimationFrame(() => {
        activateEntryAnimations(incomingIds);
        pendingFocusAnimationFrameRef.current = null;
      });
    });
  }, [activateEntryAnimations, animateCodeIds, animationToken, queueEntryAnimations]);

  useFocusEffect(
    useCallback(() => {
      isManagerFocusedRef.current = true;
      const queuedIds = queuedEntryAnimationIdsRef.current;
      if (queuedIds.length > 0) {
        const queuedIdSet = new Set(queuedIds);
        const visibleIds = savedCodes
          .filter((code) => queuedIdSet.has(code.id) && shouldAnimateCodeInCurrentList(code))
          .map((code) => code.id);
        if (visibleIds.length > 0) {
          pendingFocusAnimationFrameRef.current = requestAnimationFrame(() => {
            pendingFocusAnimationFrameRef.current = requestAnimationFrame(() => {
              activateEntryAnimations(visibleIds);
              pendingFocusAnimationFrameRef.current = null;
            });
          });
        } else {
          setPreparedEntryIds((currentIds) =>
            currentIds.filter((codeId) => !queuedIdSet.has(codeId)),
          );
          queuedEntryAnimationIdsRef.current = [];
        }
      }
      return () => {
        isManagerFocusedRef.current = false;
        if (pendingFocusAnimationFrameRef.current !== null) {
          cancelAnimationFrame(pendingFocusAnimationFrameRef.current);
          pendingFocusAnimationFrameRef.current = null;
        }
      };
    }, [activateEntryAnimations, savedCodes, shouldAnimateCodeInCurrentList]),
  );

  return {
    activateEntryAnimations,
    animatedEntryIds,
    completeEntryAnimation,
    isManagerFocusedRef,
    preparedEntryIds,
    queueEntryAnimations,
    queuedEntryAnimationIdsRef,
    setAnimatedEntryIds,
    setPreparedEntryIds,
    shouldAnimateCodeInCurrentList,
  };
}
