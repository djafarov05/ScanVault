import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

type UseProviderCommittersOptions = {
  isMountedRef: MutableRefObject<boolean>;
  setSavedCodes: Dispatch<SetStateAction<SavedCode[]>>;
};

export const useProviderCommitters = ({
  isMountedRef,
  setSavedCodes,
}: UseProviderCommittersOptions) => {
  const commitSavedCodes = useCallback(
    (
      updater: (currentSavedCodes: SavedCode[]) => SavedCode[],
      _options?: { animate?: boolean },
    ) => {
      if (isMountedRef.current) setSavedCodes((currentSavedCodes) => updater(currentSavedCodes));
    },
    [isMountedRef, setSavedCodes],
  );

  return { commitSavedCodes };
};
