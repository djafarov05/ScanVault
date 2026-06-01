import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { inferSavedCodeType } from '@/features/qr-codes/types/CodeFormat';
import {
  detectPrimaryDocumentCode,
  getImportedDocumentCodeCategory,
  getImportedDocumentCodeLabel,
  normalizeImportedCodeCategoryForStorage,
} from '@/features/qr-codes/utils/import/DocumentCodeImport';
import { parseDocumentWithOcrProvider } from '@/shared/services/ocr-import';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import { createClientId } from '@/shared/utils/Id';

type ScannerTranslate = (key: string, options?: Record<string, unknown>) => string;

export type QrCodeDocumentImportProcessorOptions = {
  currentLanguage?: string;
  imageUri: string;
  importId: string;
  addSavedCodes: (codes: SavedCode[]) => Promise<number>;
  markPendingOcrCodeImportReady: (importId: string, entityId: string) => void;
  resolvePendingOcrCodeImport: (importId: string) => void;
  showToast: (message: string, status: ToastStatus) => void;
  t: ScannerTranslate;
};

export const processQrCodeDocumentImport = async ({
  addSavedCodes,
  currentLanguage,
  imageUri,
  importId,
  markPendingOcrCodeImportReady,
  resolvePendingOcrCodeImport,
  showToast,
  t,
}: QrCodeDocumentImportProcessorOptions) => {
  try {
    const detectedCode = await detectPrimaryDocumentCode({ uri: imageUri });
    const detectedCodeType = detectedCode ? inferSavedCodeType(detectedCode.format) : null;
    const importResult = await parseDocumentWithOcrProvider(imageUri, {
      locale: currentLanguage,
      detectedCode: detectedCode
        ? {
            format: detectedCode.format,
            type: detectedCodeType,
          }
        : null,
    });

    if (!importResult.success) {
      resolvePendingOcrCodeImport(importId);
      showToast(importResult.error || t('scanner.errors.importParseFailed'), TOAST_STATUSES.error);
      return;
    }

    let savedCodeId: string | null = null;

    if (detectedCode && detectedCodeType) {
      const savedCode: SavedCode = {
        id: createClientId(),
        data: detectedCode.data,
        label: getImportedDocumentCodeLabel(detectedCode, importResult.codeMetadata),
        category: normalizeImportedCodeCategoryForStorage(
          getImportedDocumentCodeCategory(importResult.codeMetadata),
        ),
        type: detectedCodeType,
        codeFormat: detectedCode.format,
        dateScanned: new Date().toISOString(),
        createdByAi: true,
      };

      const savedCount = await addSavedCodes([savedCode]);
      if (savedCount > 0) {
        savedCodeId = savedCode.id;
        markPendingOcrCodeImportReady(importId, savedCode.id);
      } else {
        resolvePendingOcrCodeImport(importId);
      }
    } else {
      resolvePendingOcrCodeImport(importId);
    }

    if (!savedCodeId) {
      showToast(t('scanner.errors.importNoDataDetected'), TOAST_STATUSES.error);
      return;
    }

    showToast(t('scanner.importSavedCodeOnly'), TOAST_STATUSES.success);
  } catch {
    showToast(t('scanner.errors.importParseFailed'), TOAST_STATUSES.error);
  } finally {
    resolvePendingOcrCodeImport(importId);
  }
};
