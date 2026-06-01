import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useApp } from '@/providers/app-provider';
import { APP_MODES } from '@/shared/constants/AppMode';
import { ROUTES } from '@/shared/constants/Routes';
import { TOAST_STATUSES } from '@/shared/constants/Toast';
import { useI18n } from '@/shared/hooks/useI18n';
import { normalizeOcrGalleryImageToJpeg } from '@/shared/services/ocr-import/OcrImportImageNormalizer';
import { parseDocumentWithOcrProvider } from '@/shared/services/ocr-import';
import { createClientId } from '@/shared/utils/Id';
import { isAndroid } from '@/shared/utils/Platform';
import { inferSavedCodeType } from '@/features/qr-codes/types/CodeFormat';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import {
  detectPrimaryDocumentCode,
  getImportedDocumentCodeCategory,
  getImportedDocumentCodeLabel,
  normalizeImportedCodeCategoryForStorage,
} from '@/features/qr-codes/utils/import/DocumentCodeImport';
import { importQrCodeFromGallery } from '@/features/qr-codes/utils/import/QrCodeManagerImport';
import { registerQrManagerAssistantActionHandler } from '@/features/qr-codes/utils/manager/QrCodeManagerAssistantAction';
import { getPreselectedCategoryForFilter } from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';
import { useQrCodeManagerImportAnimation } from '@/features/qr-codes/hooks/manager/import/useQrCodeManagerImportAnimation';

type UseQrCodeManagerImportActionsOptions = {
  onBeforeAction: () => void;
  selectedFilter: string;
  setLocalError: Dispatch<SetStateAction<string | null>>;
};

export function useQrCodeManagerImportActions({
  onBeforeAction,
  selectedFilter,
  setLocalError,
}: UseQrCodeManagerImportActionsOptions) {
  const {
    addSavedCodes,
    appMode,
    beginPendingOcrImport,
    markPendingOcrCodeImportReady,
    resolvePendingOcrCodeImport,
    showToast,
  } = useApp();
  const { currentLanguage, t } = useI18n();
  const [isImportingCodeFromGallery, setIsImportingCodeFromGallery] = useState(false);
  const [isImportingDocumentFromGallery, setIsImportingDocumentFromGallery] = useState(false);
  const importDocumentHandlerRef = useRef<() => void | Promise<void>>(() => {});
  const isImportingFromGallery = isImportingCodeFromGallery || isImportingDocumentFromGallery;
  const galleryImportAnim = useQrCodeManagerImportAnimation(isImportingFromGallery);

  const processDocumentImportInBackground = useCallback(
    async ({ importId, imageUri }: { importId: string; imageUri: string }) => {
      let isCodePendingResolved = false;

      try {
        const detectedCode = await detectPrimaryDocumentCode({ uri: imageUri });
        const detectedCodeType = detectedCode ? inferSavedCodeType(detectedCode.format) : null;
        const importResult = await parseDocumentWithOcrProvider(imageUri, {
          locale: currentLanguage,
          detectedCode: detectedCode
            ? { format: detectedCode.format, type: detectedCodeType }
            : null,
        });
        if (!importResult.success) {
          resolvePendingOcrCodeImport(importId);
          isCodePendingResolved = true;
          const message = importResult.error || t('scanner.errors.importParseFailed');
          setLocalError(message);
          showToast(message, TOAST_STATUSES.error);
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
          markPendingOcrCodeImportReady(importId, savedCode.id);
          if ((await addSavedCodes([savedCode])) > 0) {
            savedCodeId = savedCode.id;
          } else {
            resolvePendingOcrCodeImport(importId);
          }
          isCodePendingResolved = true;
        } else {
          resolvePendingOcrCodeImport(importId);
          isCodePendingResolved = true;
        }

        if (!savedCodeId) {
          const message = t('scanner.errors.importNoDataDetected');
          setLocalError(message);
          showToast(message, TOAST_STATUSES.error);
        } else {
          showToast(t('scanner.importSavedCodeOnly'), TOAST_STATUSES.success);
        }
      } catch {
        const message = t('scanner.errors.importParseFailed');
        setLocalError(message);
        showToast(message, TOAST_STATUSES.error);
      } finally {
        if (!isCodePendingResolved) resolvePendingOcrCodeImport(importId);
      }
    },
    [
      addSavedCodes,
      currentLanguage,
      markPendingOcrCodeImportReady,
      resolvePendingOcrCodeImport,
      setLocalError,
      showToast,
      t,
    ],
  );

  const handleImportDocumentFromGallery = useCallback(async () => {
    onBeforeAction();
    if (appMode === APP_MODES.offline) {
      setLocalError(t('qrManager.offlineFeatureError'));
      return;
    }
    if (isImportingDocumentFromGallery) return;
    setIsImportingDocumentFromGallery(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        const message = t('qrManager.galleryPermissionRequired');
        setLocalError(message);
        showToast(message, TOAST_STATUSES.error);
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        legacy: isAndroid,
        base64: false,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      const normalizedImage = await normalizeOcrGalleryImageToJpeg(result.assets[0]);
      const importId = createClientId();
      beginPendingOcrImport(importId);
      void processDocumentImportInBackground({ importId, imageUri: normalizedImage.normalizedUri });
    } catch {
      const message = t('qrManager.galleryImportFailed');
      setLocalError(message);
      showToast(message, TOAST_STATUSES.error);
    } finally {
      setIsImportingDocumentFromGallery(false);
    }
  }, [
    appMode,
    beginPendingOcrImport,
    isImportingDocumentFromGallery,
    onBeforeAction,
    processDocumentImportInBackground,
    setLocalError,
    showToast,
    t,
  ]);

  useEffect(() => {
    importDocumentHandlerRef.current = handleImportDocumentFromGallery;
  }, [handleImportDocumentFromGallery]);

  useEffect(() => {
    return registerQrManagerAssistantActionHandler(async () => {
      await importDocumentHandlerRef.current();
    });
  }, []);

  const handleImportFromGallery = useCallback(async () => {
    onBeforeAction();
    if (isImportingFromGallery) return;
    setIsImportingCodeFromGallery(true);
    try {
      const result = await importQrCodeFromGallery();
      if (result.type === 'cancelled') return;
      if (result.type === 'error') {
        const message = t(result.key);
        setLocalError(message);
        showToast(message, TOAST_STATUSES.error);
        return;
      }
      const params: Record<string, string> = {
        importedData: result.importedData,
        importedType: result.importedType,
        mode: 'single',
        source: 'gallery',
      };
      if (selectedFilter !== 'all') {
        params.category = getPreselectedCategoryForFilter(selectedFilter);
      }
      router.push({ pathname: ROUTES.scanner, params });
    } finally {
      setIsImportingCodeFromGallery(false);
    }
  }, [isImportingFromGallery, onBeforeAction, selectedFilter, setLocalError, showToast, t]);

  const handleScanCode = useCallback(() => {
    onBeforeAction();
    const params: Record<string, string> = { mode: 'single' };
    if (selectedFilter !== 'all') {
      params.category = getPreselectedCategoryForFilter(selectedFilter);
    }
    router.push({ pathname: ROUTES.scanner, params });
  }, [onBeforeAction, selectedFilter]);

  return {
    galleryImportAnim,
    handleImportFromGallery,
    handleScanCode,
    isImportingCodeFromGallery,
    isImportingFromGallery,
  };
}
