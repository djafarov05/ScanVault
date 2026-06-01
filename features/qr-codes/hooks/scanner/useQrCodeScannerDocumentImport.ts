import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { Animated } from 'react-native';
import { CameraView } from 'expo-camera';
import { router } from 'expo-router';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { BatchCodeScanInput } from '@/features/qr-codes/types/QrCodeAi';
import type { QrCodeScannerMode } from '@/features/qr-codes/types/QrCodeScanner';
import { useQrCodeScannerAppStateRecovery } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerAppStateRecovery';
import { useQrCodeScannerImportAnimations } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerImportAnimations';
import { processQrCodeDocumentImport } from '@/features/qr-codes/utils/import/QrCodeDocumentImportProcessor';
import { ROUTES } from '@/shared/constants/Routes';
import { createClientId } from '@/shared/utils/Id';

const MIN_IMPORT_PREVIEW_DURATION_MS = 3000;

type ScannerTranslate = (key: string, options?: Record<string, unknown>) => string;

type DocumentImportOptions = {
  currentLanguage?: string;
  frameWarningAnim: Animated.Value;
  hasImportedImagePrefill: boolean;
  importImageUri: string;
  isFrameWarningVisible: boolean;
  isMultipleWarningVisible: boolean;
  multipleWarningAnim: Animated.Value;
  saveFormAnim: Animated.Value;
  scanned: boolean;
  addSavedCodes: (codes: SavedCode[]) => Promise<number>;
  beginPendingOcrImport: (id: string) => void;
  canUseScanMode: (mode: QrCodeScannerMode) => boolean;
  hideScanWarnings: () => void;
  markPendingOcrCodeImportReady: (importId: string, entityId: string) => void;
  resolvePendingOcrCodeImport: (importId: string) => void;
  setBatchItems: Dispatch<SetStateAction<BatchCodeScanInput[]>>;
  setLabel: (value: string) => void;
  setLabelError: (value: string | null) => void;
  setLocalError: (value: string | null) => void;
  setScanned: (value: boolean) => void;
  setScannedData: (value: string) => void;
  setScannedRawType: (value: string) => void;
  setScanMode: (mode: QrCodeScannerMode) => void;
  showToast: Parameters<typeof processQrCodeDocumentImport>[0]['showToast'];
  t: ScannerTranslate;
};

export function useQrCodeScannerDocumentImport({
  addSavedCodes,
  beginPendingOcrImport,
  canUseScanMode,
  currentLanguage,
  frameWarningAnim,
  hasImportedImagePrefill,
  hideScanWarnings,
  importImageUri,
  isFrameWarningVisible,
  isMultipleWarningVisible,
  markPendingOcrCodeImportReady,
  multipleWarningAnim,
  resolvePendingOcrCodeImport,
  saveFormAnim,
  scanned,
  setBatchItems,
  setLabel,
  setLabelError,
  setLocalError,
  setScanned,
  setScannedData,
  setScannedRawType,
  setScanMode,
  showToast,
  t,
}: DocumentImportOptions) {
  const [isImportCapturing, setIsImportCapturing] = useState(false);
  const [capturedImportPreviewUri, setCapturedImportPreviewUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);
  const processedImportedImageRef = useRef<string>('');
  const isScreenMountedRef = useRef(true);
  const {
    animateImportPreviewIn,
    animateScannerExit,
    importPreviewAnim,
    resetImportAnimations,
    scannerExitAnim,
  } = useQrCodeScannerImportAnimations();

  const resetImportPreview = useCallback(() => {
    setIsImportCapturing(false);
    setCapturedImportPreviewUri(null);
    resetImportAnimations();
  }, [resetImportAnimations]);

  const navigateToQrManager = useCallback(() => {
    hideScanWarnings();
    router.replace(ROUTES.tabsQrManager);
  }, [hideScanWarnings]);

  const processDocumentImportInBackground = useCallback(
    (params: { importId: string; imageUri: string }) =>
      processQrCodeDocumentImport({
        ...params,
        addSavedCodes,
        currentLanguage,
        markPendingOcrCodeImportReady,
        resolvePendingOcrCodeImport,
        showToast,
        t,
      }),
    [
      addSavedCodes,
      currentLanguage,
      markPendingOcrCodeImportReady,
      resolvePendingOcrCodeImport,
      showToast,
      t,
    ],
  );

  useEffect(() => {
    return () => {
      isScreenMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!canUseScanMode('import')) {
      if (hasImportedImagePrefill) {
        setLocalError(t('qrManager.offlineFeatureError'));
      }
      return;
    }
    if (!hasImportedImagePrefill || processedImportedImageRef.current === importImageUri) {
      return;
    }

    processedImportedImageRef.current = importImageUri;
    setScanMode('import');
    setScanned(false);
    setScannedData('');
    setScannedRawType('');
    setLabel('');
    setBatchItems([]);
    setLocalError(null);
    setLabelError(null);
    hideScanWarnings();
    setCapturedImportPreviewUri(importImageUri);
    animateImportPreviewIn();

    const importId = createClientId();
    beginPendingOcrImport(importId);
    setIsImportCapturing(true);
    setTimeout(() => {
      void processDocumentImportInBackground({ importId, imageUri: importImageUri });
    }, 0);

    void (async () => {
      await new Promise((resolve) => setTimeout(resolve, MIN_IMPORT_PREVIEW_DURATION_MS));
      await animateScannerExit();
      navigateToQrManager();
      if (isScreenMountedRef.current) {
        setIsImportCapturing(false);
      }
    })();
  }, [
    animateImportPreviewIn,
    animateScannerExit,
    beginPendingOcrImport,
    canUseScanMode,
    hasImportedImagePrefill,
    hideScanWarnings,
    importImageUri,
    navigateToQrManager,
    processDocumentImportInBackground,
    setBatchItems,
    setLabel,
    setLabelError,
    setLocalError,
    setScanned,
    setScannedData,
    setScannedRawType,
    setScanMode,
    t,
  ]);

  useQrCodeScannerAppStateRecovery({
    capturedImportPreviewUri,
    frameWarningAnim,
    importPreviewAnim,
    isFrameWarningVisible,
    isImportCapturing,
    isMultipleWarningVisible,
    isScreenMountedRef,
    multipleWarningAnim,
    navigateToQrManager,
    saveFormAnim,
    scanned,
    scannerExitAnim,
    setIsImportCapturing,
  });

  const handleCaptureImportDocument = useCallback(async () => {
    if (isImportCapturing) {
      return;
    }
    if (!canUseScanMode('import')) {
      setLocalError(t('qrManager.offlineFeatureError'));
      return;
    }
    if (!cameraRef.current) {
      setLocalError(t('common.cameraNotAvailableWeb'));
      return;
    }

    setLocalError(null);
    setLabelError(null);
    setIsImportCapturing(true);

    try {
      const picture = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });
      if (!picture?.uri) {
        setLocalError(t('scanner.errors.importCaptureFailed'));
        return;
      }

      const importId = createClientId();
      beginPendingOcrImport(importId);
      setCapturedImportPreviewUri(picture.uri);
      animateImportPreviewIn();
      setTimeout(() => {
        void processDocumentImportInBackground({ importId, imageUri: picture.uri });
      }, 0);

      await new Promise((resolve) => setTimeout(resolve, MIN_IMPORT_PREVIEW_DURATION_MS));
      await animateScannerExit();
      navigateToQrManager();
    } catch {
      setLocalError(t('scanner.errors.importParseFailed'));
    } finally {
      if (isScreenMountedRef.current) {
        setIsImportCapturing(false);
      }
    }
  }, [
    animateImportPreviewIn,
    animateScannerExit,
    beginPendingOcrImport,
    canUseScanMode,
    isImportCapturing,
    navigateToQrManager,
    processDocumentImportInBackground,
    setLabelError,
    setLocalError,
    t,
  ]);

  return {
    cameraRef,
    capturedImportPreviewUri,
    handleCaptureImportDocument,
    importPreviewAnim,
    isImportCapturing,
    resetImportPreview,
    scannerExitAnim,
  };
}
