import type { useQrCodeScannerController } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerController';

export type QrCodeScannerViewProps = ReturnType<typeof useQrCodeScannerController>;

export type QrCodeScannerPermissionStateProps = Pick<
  QrCodeScannerViewProps,
  'permission' | 'requestPermission' | 'styles' | 't' | 'theme'
>;

export type QrCodeScannerPermissionLoadingProps = Pick<
  QrCodeScannerPermissionStateProps,
  'styles' | 't'
>;

export type QrCodeScannerHeaderProps = Pick<
  QrCodeScannerViewProps,
  'isImportMode' | 'navigateToQrManager' | 'scanned' | 'styles' | 't' | 'theme'
>;

export type QrCodeScannerModeSelectorProps = Pick<
  QrCodeScannerViewProps,
  | 'batchItems'
  | 'canUseScanMode'
  | 'handleModeChange'
  | 'handleSaveBatchCodes'
  | 'isOnlineOnlyScanMode'
  | 'isSavingBatch'
  | 'pendingBatchCount'
  | 'scanMode'
  | 'scanned'
  | 'styles'
  | 't'
  | 'theme'
>;

export type QrCodeScannerCameraPanelProps = Pick<
  QrCodeScannerViewProps,
  | 'barcodeScannerSettings'
  | 'cameraLayout'
  | 'cameraRef'
  | 'capturedImportPreviewUri'
  | 'frameWarningAnim'
  | 'handleBarCodeScanned'
  | 'handleCaptureImportDocument'
  | 'hasImportedImagePrefill'
  | 'importPreviewAnim'
  | 'isFrameWarningVisible'
  | 'isImportCapturing'
  | 'isImportMode'
  | 'isMultipleWarningVisible'
  | 'multipleWarningAnim'
  | 'scanFrameSize'
  | 'scanMode'
  | 'setCameraLayout'
  | 'styles'
  | 't'
  | 'theme'
>;

export type QrCodeScannerSavePanelProps = Pick<
  QrCodeScannerViewProps,
  | 'codeCategories'
  | 'handleAddAndScanNext'
  | 'handleRescan'
  | 'handleSaveBatchCodes'
  | 'handleSaveCode'
  | 'isSavingBatch'
  | 'isSavingSingle'
  | 'label'
  | 'labelError'
  | 'pendingBatchCount'
  | 'saveFormAnim'
  | 'scanMode'
  | 'scannedData'
  | 'selectedCategory'
  | 'setLabel'
  | 'setLabelError'
  | 'setSelectedCategory'
  | 'styles'
  | 'suggestedLabel'
  | 't'
  | 'theme'
>;
