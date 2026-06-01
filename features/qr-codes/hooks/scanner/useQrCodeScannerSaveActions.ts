import { useCallback, useMemo, useState } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { BatchCodeScanInput } from '@/features/qr-codes/types/QrCodeAi';
import type { QrCodeScannerMode } from '@/features/qr-codes/types/QrCodeScanner';
import { inferSavedCodeType } from '@/features/qr-codes/types/CodeFormat';
import { buildSuggestedCodeLabel } from '@/features/qr-codes/utils/format/QrLabel';
import { labelBatchCodesWithAI } from '@/features/qr-codes/utils/format/QrCodeAi';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import {
  getScanKey,
  resolveScannedCodeFormat,
} from '@/features/qr-codes/utils/scanner/QrCodeScannerDetection';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import { createClientId } from '@/shared/utils/Id';

type ScannerTranslate = (key: string, options?: Record<string, unknown>) => string;

type SaveActionsOptions = {
  currentLanguage?: string;
  label: string;
  scanMode: QrCodeScannerMode;
  scanned: boolean;
  scannedData: string;
  scannedRawType: string;
  selectedCategory: string;
  suggestedLabel: string;
  addSavedCodes: (codes: SavedCode[]) => Promise<number>;
  canUseScanMode: (mode: QrCodeScannerMode) => boolean;
  navigateToQrManager: (animatedCodeIds?: string[]) => void;
  resetCurrentScan: () => void;
  setLabelError: (value: string | null) => void;
  setLocalError: (value: string | null) => void;
  showToast: (message: string, status: ToastStatus) => void;
  t: ScannerTranslate;
};

const getFinalSingleCodeLabel = (label: string, suggestedLabel: string) =>
  (String(label ?? '').trim() || String(suggestedLabel ?? '').trim()).trim().slice(0, 100);

export function useQrCodeScannerSaveActions({
  addSavedCodes,
  canUseScanMode,
  currentLanguage,
  label,
  navigateToQrManager,
  resetCurrentScan,
  scanMode,
  scanned,
  scannedData,
  scannedRawType,
  selectedCategory,
  setLabelError,
  setLocalError,
  showToast,
  suggestedLabel,
  t,
}: SaveActionsOptions) {
  const [batchItems, setBatchItems] = useState<BatchCodeScanInput[]>([]);
  const [isSavingBatch, setIsSavingBatch] = useState(false);
  const [isSavingSingle, setIsSavingSingle] = useState(false);

  const hasCurrentScan = scannedData.trim().length > 0;
  const isCurrentAlreadyQueued =
    hasCurrentScan && batchItems.some((item) => getScanKey(item.data) === getScanKey(scannedData));
  const pendingBatchCount =
    batchItems.length +
    (scanMode === 'batch' && scanned && hasCurrentScan && !isCurrentAlreadyQueued ? 1 : 0);

  const queuedBatchPayload = useMemo(() => {
    const payload: BatchCodeScanInput[] = [...batchItems];
    if (hasCurrentScan && !isCurrentAlreadyQueued) {
      payload.push({
        data: scannedData.trim(),
        detectedType: scannedRawType,
      });
    }
    return payload;
  }, [batchItems, hasCurrentScan, isCurrentAlreadyQueued, scannedData, scannedRawType]);

  const handleSaveCode = useCallback(async () => {
    if (isSavingSingle) {
      return;
    }

    setLocalError(null);
    setLabelError(null);

    const finalLabel = getFinalSingleCodeLabel(label, suggestedLabel);
    if (!finalLabel) {
      setLabelError(t('common.enterLabelForCode'));
      return;
    }

    setIsSavingSingle(true);

    const detectedFormat = resolveScannedCodeFormat(scannedRawType, scannedData);
    const savedCode: SavedCode = {
      id: createClientId(),
      data: scannedData,
      label: finalLabel,
      category: normalizeQrCodeCategory(selectedCategory),
      type: inferSavedCodeType(detectedFormat),
      codeFormat: detectedFormat,
      dateScanned: new Date().toISOString(),
      createdByAi: false,
    };

    const savedCount = await addSavedCodes([savedCode]);
    if (savedCount === 0) {
      setLocalError(t('scanner.errors.saveSingleFailed'));
      setIsSavingSingle(false);
      return;
    }

    showToast(t('scanner.codeSaved'), TOAST_STATUSES.success);
    navigateToQrManager([savedCode.id]);
  }, [
    addSavedCodes,
    isSavingSingle,
    label,
    navigateToQrManager,
    scannedData,
    scannedRawType,
    selectedCategory,
    setLabelError,
    setLocalError,
    showToast,
    suggestedLabel,
    t,
  ]);

  const addCurrentScanToBatch = useCallback((): boolean => {
    if (!hasCurrentScan) {
      setLocalError(t('scanner.errors.noScannedCode'));
      return false;
    }

    if (isCurrentAlreadyQueued) {
      setLocalError(t('scanner.errors.duplicateInBatch'));
      return false;
    }

    setBatchItems((prev) => [...prev, { data: scannedData.trim(), detectedType: scannedRawType }]);
    return true;
  }, [hasCurrentScan, isCurrentAlreadyQueued, scannedData, scannedRawType, setLocalError, t]);

  const handleAddAndScanNext = useCallback(() => {
    addCurrentScanToBatch();
    resetCurrentScan();
  }, [addCurrentScanToBatch, resetCurrentScan]);

  const handleSaveBatchCodes = useCallback(async () => {
    if (isSavingBatch) {
      return;
    }
    if (!canUseScanMode('batch')) {
      setLocalError(t('qrManager.offlineFeatureError'));
      return;
    }

    setLocalError(null);
    setLabelError(null);

    if (queuedBatchPayload.length === 0) {
      setLocalError(t('scanner.errors.scanAtLeastOne'));
      return;
    }

    setIsSavingBatch(true);
    try {
      const aiResults = await labelBatchCodesWithAI(queuedBatchPayload, currentLanguage);
      const now = Date.now();
      const savedCodesBatch: SavedCode[] = queuedBatchPayload.map((entry, index) => {
        const aiResult = aiResults[index];
        const resolvedFormat = resolveScannedCodeFormat(
          entry.detectedType,
          entry.data,
          aiResult?.type,
        );
        const fallbackLabel = buildSuggestedCodeLabel({
          rawData: entry.data,
          categoryLabel: t('scanner.savedCodeLabel'),
        }).slice(0, 100);
        const finalLabel = (
          String(aiResult?.label ?? '').trim() ||
          fallbackLabel ||
          String(t('scanner.codeWithNumber', { number: index + 1 }) ?? '')
        )
          .trim()
          .slice(0, 100);

        return {
          id: createClientId(),
          data: entry.data,
          label: finalLabel,
          category: normalizeQrCodeCategory(aiResult?.category),
          type: inferSavedCodeType(resolvedFormat),
          codeFormat: resolvedFormat,
          dateScanned: new Date(now + index).toISOString(),
          createdByAi: true,
        };
      });

      const savedCount = await addSavedCodes(savedCodesBatch);
      if (savedCount === 0) {
        setLocalError(t('scanner.errors.noValidCodes'));
        return;
      }

      setBatchItems([]);
      showToast(t('scanner.codeSaved'), TOAST_STATUSES.success);
      navigateToQrManager(savedCodesBatch.map((code) => code.id));
    } catch {
      setLocalError(t('scanner.errors.saveBatchFailed'));
    } finally {
      setIsSavingBatch(false);
    }
  }, [
    addSavedCodes,
    canUseScanMode,
    currentLanguage,
    isSavingBatch,
    navigateToQrManager,
    queuedBatchPayload,
    setLabelError,
    setLocalError,
    showToast,
    t,
  ]);

  return {
    batchItems,
    handleAddAndScanNext,
    handleSaveBatchCodes,
    handleSaveCode,
    isSavingBatch,
    isSavingSingle,
    pendingBatchCount,
    setBatchItems,
    setIsSavingSingle,
  };
}
