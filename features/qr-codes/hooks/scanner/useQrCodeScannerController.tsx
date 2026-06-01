import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { useApp } from '@/providers/app-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { APP_MODES } from '@/shared/constants/AppMode';
import type { QrCodeScannerMode } from '@/features/qr-codes/types/QrCodeScanner';
import { buildSuggestedCodeLabel } from '@/features/qr-codes/utils/format/QrLabel';
import { getQrCodeCategoryLabel } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { createStyles } from '@/features/qr-codes/screens/QrCodeScannerScreen.styles';
import {
  CAMERA_BARCODE_TYPES,
  getScanFrameRect,
  getScanFrameSize,
} from '@/features/qr-codes/utils/scanner/QrCodeScannerDetection';
import { useQrCodeScannerDetection } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerDetection';
import { useQrCodeScannerDocumentImport } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerDocumentImport';
import { useQrCodeScannerNavigation } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerNavigation';
import { useQrCodeScannerRouteEffects } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerRouteEffects';
import { useQrCodeScannerRouteParams } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerRouteParams';
import { useQrCodeScannerSaveActions } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerSaveActions';
import { useQrCodeScannerSaveFormAnimation } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerSaveFormAnimation';
import { useQrCodeScannerWarnings } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerWarnings';

const BARCODE_SCANNER_SETTINGS = {
  barcodeTypes: CAMERA_BARCODE_TYPES,
};

const isOnlineOnlyScanMode = (mode: QrCodeScannerMode): boolean => mode !== 'single';

export function useQrCodeScannerController() {
  const routeParams = useQrCodeScannerRouteParams();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanMode, setScanMode] = useState<QrCodeScannerMode>('single');
  const [scanned, setScanned] = useState(routeParams.hasImportedPrefill);
  const [scannedData, setScannedData] = useState<string>(routeParams.normalizedImportedData);
  const [scannedRawType, setScannedRawType] = useState<string>(routeParams.normalizedImportedType);
  const [label, setLabel] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [cameraLayout, setCameraLayout] = useState({ width: 0, height: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>(routeParams.initialCategory);

  const {
    addSavedCodes,
    appMode,
    beginPendingOcrImport,
    clearError,
    codeCategories,
    error,
    markPendingOcrCodeImportReady,
    resolvePendingOcrCodeImport,
    showToast,
  } = useApp();
  const { currentLanguage, t } = useI18n();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isOfflineMode = appMode === APP_MODES.offline;
  const processedImportedCodeRef = useRef<string>(routeParams.importedPrefillSignature);
  const isSavingBatchRef = useRef(false);
  const saveFormAnim = useQrCodeScannerSaveFormAnimation(scanned);

  const warnings = useQrCodeScannerWarnings();
  const { navigateToQrManager } = useQrCodeScannerNavigation(warnings.hideScanWarnings);

  const isImportMode = scanMode === 'import';
  const scanFrameSize = useMemo(() => getScanFrameSize(cameraLayout), [cameraLayout]);
  const scanFrameRect = useMemo(
    () => getScanFrameRect(cameraLayout, scanFrameSize),
    [cameraLayout, scanFrameSize],
  );
  const canUseScanMode = useCallback(
    (targetMode: QrCodeScannerMode) => !(isOfflineMode && isOnlineOnlyScanMode(targetMode)),
    [isOfflineMode],
  );

  const suggestedLabel = useMemo(() => {
    return buildSuggestedCodeLabel({
      rawData: scannedData,
      categoryLabel: getQrCodeCategoryLabel(selectedCategory, t),
    });
  }, [scannedData, selectedCategory, t]);

  const resetScanFields = useCallback(() => {
    setScanned(false);
    setScannedData('');
    setScannedRawType('');
    setLabel('');
    setLabelError(null);
    warnings.hideScanWarnings();
  }, [warnings]);

  const { clearDetectionBuffer, handleBarCodeScanned } = useQrCodeScannerDetection({
    hideScanWarnings: warnings.hideScanWarnings,
    isImportMode,
    isSavingBatch: () => isSavingBatchRef.current,
    scanFrameRect,
    scanMode,
    scanned,
    setLabelError,
    setLocalError,
    setScanned,
    setScannedData,
    setScannedRawType,
    showFrameWarning: warnings.showFrameWarning,
    showMultipleWarning: warnings.showMultipleWarning,
  });

  const saveActions = useQrCodeScannerSaveActions({
    addSavedCodes,
    canUseScanMode,
    currentLanguage,
    label,
    navigateToQrManager,
    resetCurrentScan: () => {
      clearDetectionBuffer();
      resetScanFields();
    },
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
  });

  useEffect(() => {
    isSavingBatchRef.current = saveActions.isSavingBatch;
  }, [saveActions.isSavingBatch]);

  const resetCurrentScan = useCallback(() => {
    clearDetectionBuffer();
    resetScanFields();
    saveActions.setIsSavingSingle(false);
  }, [clearDetectionBuffer, resetScanFields, saveActions]);

  const documentImport = useQrCodeScannerDocumentImport({
    addSavedCodes,
    beginPendingOcrImport,
    canUseScanMode,
    currentLanguage,
    frameWarningAnim: warnings.frameWarningAnim,
    hasImportedImagePrefill: routeParams.hasImportedImagePrefill,
    hideScanWarnings: warnings.hideScanWarnings,
    importImageUri: routeParams.normalizedImportedImageUri,
    isFrameWarningVisible: warnings.isFrameWarningVisible,
    isMultipleWarningVisible: warnings.isMultipleWarningVisible,
    markPendingOcrCodeImportReady,
    multipleWarningAnim: warnings.multipleWarningAnim,
    resolvePendingOcrCodeImport,
    saveFormAnim,
    scanned,
    setBatchItems: saveActions.setBatchItems,
    setLabel,
    setLabelError,
    setLocalError,
    setScanned,
    setScannedData,
    setScannedRawType,
    setScanMode,
    showToast,
    t,
  });

  const handleRescan = useCallback(() => {
    resetCurrentScan();
    setLocalError(null);
  }, [resetCurrentScan]);

  const resetScannerModeState = useCallback(() => {
    clearDetectionBuffer();
    saveActions.setBatchItems([]);
    documentImport.resetImportPreview();
    warnings.hideScanWarnings();
    resetScanFields();
    setLocalError(null);
  }, [clearDetectionBuffer, documentImport, resetScanFields, saveActions, warnings]);

  const handleModeChange = useCallback(
    (nextMode: QrCodeScannerMode) => {
      if (documentImport.isImportCapturing || scanMode === nextMode || !canUseScanMode(nextMode)) {
        return;
      }
      setScanMode(nextMode);
      setLocalError(null);
      setLabelError(null);
      resetCurrentScan();
      documentImport.resetImportPreview();
      if (nextMode !== 'batch') {
        saveActions.setBatchItems([]);
      }
    },
    [canUseScanMode, documentImport, resetCurrentScan, saveActions, scanMode],
  );

  useQrCodeScannerRouteEffects({
    canUseScanMode,
    clearDetectionBuffer,
    documentImport,
    permissionGranted: permission?.granted,
    processedImportedCodeRef,
    requestPermission,
    routeParams,
    saveActions,
    setLabelError,
    setLocalError,
    setScanned,
    setScannedData,
    setScannedRawType,
    setScanMode,
    t,
    warnings,
  });

  useEffect(() => {
    if (canUseScanMode(scanMode)) {
      return;
    }

    setScanMode('single');
    resetScannerModeState();
  }, [canUseScanMode, resetScannerModeState, scanMode]);

  const needsCameraView = isImportMode ? !routeParams.hasImportedImagePrefill : !scanned;

  return {
    barcodeScannerSettings: BARCODE_SCANNER_SETTINGS,
    batchItems: saveActions.batchItems,
    cameraLayout,
    cameraRef: documentImport.cameraRef,
    canUseScanMode,
    capturedImportPreviewUri: documentImport.capturedImportPreviewUri,
    clearError,
    codeCategories,
    error,
    frameWarningAnim: warnings.frameWarningAnim,
    handleAddAndScanNext: saveActions.handleAddAndScanNext,
    handleBarCodeScanned,
    handleCaptureImportDocument: documentImport.handleCaptureImportDocument,
    handleModeChange,
    handleRescan,
    handleSaveBatchCodes: saveActions.handleSaveBatchCodes,
    handleSaveCode: saveActions.handleSaveCode,
    hasImportedImagePrefill: routeParams.hasImportedImagePrefill,
    importPreviewAnim: documentImport.importPreviewAnim,
    isFrameWarningVisible: warnings.isFrameWarningVisible,
    isImportCapturing: documentImport.isImportCapturing,
    isImportMode,
    isMultipleWarningVisible: warnings.isMultipleWarningVisible,
    isOnlineOnlyScanMode,
    isSavingBatch: saveActions.isSavingBatch,
    isSavingSingle: saveActions.isSavingSingle,
    label,
    labelError,
    localError,
    multipleWarningAnim: warnings.multipleWarningAnim,
    navigateToQrManager,
    needsCameraView,
    pendingBatchCount: saveActions.pendingBatchCount,
    permission,
    requestPermission,
    saveFormAnim,
    scanFrameSize,
    scanMode,
    scanned,
    scannedData,
    scannerExitAnim: documentImport.scannerExitAnim,
    selectedCategory,
    setCameraLayout,
    setLabel,
    setLabelError,
    setLocalError,
    setSelectedCategory,
    styles,
    suggestedLabel,
    t,
    theme,
  };
}
