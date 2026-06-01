import { useCallback, useMemo, useRef, useState } from 'react';
import { useQrCodeManagerDeleteFlow } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeleteFlow';
import type { QrCodeManagerDeleteControlsParams } from '@/features/qr-codes/types/QrCodeManagerDeleteFlow';

export function useQrCodeManagerDeleteControls(params: QrCodeManagerDeleteControlsParams) {
  const {
    displayedCodesForRender,
    remoteCodes,
    remoteSearchCodes,
    savedCodes,
    setSwipeDeleteConfirmationEnabled,
    swipeDeleteConfirmationEnabled,
    swipeInteractionsEnabled,
  } = params;
  const [pendingDeleteCodeId, setPendingDeleteCodeId] = useState<string | null>(null);
  const [disableDeleteConfirmOnConfirm, setDisableDeleteConfirmOnConfirm] = useState(false);
  const lastPendingDeleteCodeLabelRef = useRef('');
  const { handleDeleteCode, handleDeleteCodeAnimationComplete } =
    useQrCodeManagerDeleteFlow(params);

  const deleteCodeLabel = useMemo(() => {
    if (!pendingDeleteCodeId) {
      return lastPendingDeleteCodeLabelRef.current;
    }
    const pendingCode = [
      ...displayedCodesForRender,
      ...remoteCodes,
      ...remoteSearchCodes,
      ...savedCodes,
    ].find((code) => code.id === pendingDeleteCodeId);
    return pendingCode?.label ?? lastPendingDeleteCodeLabelRef.current;
  }, [displayedCodesForRender, pendingDeleteCodeId, remoteCodes, remoteSearchCodes, savedCodes]);

  const closeDeleteCodeConfirm = useCallback(() => {
    setPendingDeleteCodeId(null);
    setDisableDeleteConfirmOnConfirm(false);
  }, []);

  const requestDeleteCode = useCallback(
    (codeId: string) => {
      if (!swipeInteractionsEnabled || !swipeDeleteConfirmationEnabled) {
        handleDeleteCode(codeId);
        return;
      }
      const pendingCode = [
        ...displayedCodesForRender,
        ...remoteCodes,
        ...remoteSearchCodes,
        ...savedCodes,
      ].find((code) => code.id === codeId);
      lastPendingDeleteCodeLabelRef.current = pendingCode?.label ?? '';
      setPendingDeleteCodeId(codeId);
      setDisableDeleteConfirmOnConfirm(false);
    },
    [
      displayedCodesForRender,
      handleDeleteCode,
      remoteCodes,
      remoteSearchCodes,
      savedCodes,
      swipeDeleteConfirmationEnabled,
      swipeInteractionsEnabled,
    ],
  );

  const confirmDeleteCode = useCallback(async () => {
    if (!pendingDeleteCodeId) {
      return;
    }
    if (disableDeleteConfirmOnConfirm) {
      await setSwipeDeleteConfirmationEnabled(false);
    }
    const deletingCodeId = pendingDeleteCodeId;
    closeDeleteCodeConfirm();
    handleDeleteCode(deletingCodeId);
  }, [
    closeDeleteCodeConfirm,
    disableDeleteConfirmOnConfirm,
    handleDeleteCode,
    pendingDeleteCodeId,
    setSwipeDeleteConfirmationEnabled,
  ]);

  return {
    closeDeleteCodeConfirm,
    confirmDeleteCode,
    deleteCodeLabel,
    disableDeleteConfirmOnConfirm,
    handleDeleteCodeAnimationComplete,
    pendingDeleteCodeId,
    requestDeleteCode,
    setDisableDeleteConfirmOnConfirm,
  };
}
