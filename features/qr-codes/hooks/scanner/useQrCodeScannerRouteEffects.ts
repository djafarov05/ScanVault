import { useEffect, type MutableRefObject } from 'react';
import type { QrCodeScannerMode } from '@/features/qr-codes/types/QrCodeScanner';
import type { useQrCodeScannerRouteParams } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerRouteParams';
import type { useQrCodeScannerDocumentImport } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerDocumentImport';
import type { useQrCodeScannerSaveActions } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerSaveActions';
import type { useQrCodeScannerWarnings } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerWarnings';

type ScannerRouteParams = ReturnType<typeof useQrCodeScannerRouteParams>;
type DocumentImportState = Pick<
  ReturnType<typeof useQrCodeScannerDocumentImport>,
  'resetImportPreview'
>;
type SaveActionsState = Pick<
  ReturnType<typeof useQrCodeScannerSaveActions>,
  'setBatchItems' | 'setIsSavingSingle'
>;
type WarningState = Pick<ReturnType<typeof useQrCodeScannerWarnings>, 'hideScanWarnings'>;

type RouteEffectsOptions = {
  canUseScanMode: (mode: QrCodeScannerMode) => boolean;
  clearDetectionBuffer: () => void;
  documentImport: DocumentImportState;
  permissionGranted?: boolean;
  processedImportedCodeRef: MutableRefObject<string>;
  requestPermission: () => void;
  routeParams: ScannerRouteParams;
  saveActions: SaveActionsState;
  setLabelError: (value: string | null) => void;
  setLocalError: (value: string | null) => void;
  setScanned: (value: boolean) => void;
  setScannedData: (value: string) => void;
  setScannedRawType: (value: string) => void;
  setScanMode: (mode: QrCodeScannerMode) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
  warnings: WarningState;
};

export function useQrCodeScannerRouteEffects({
  canUseScanMode,
  clearDetectionBuffer,
  documentImport,
  permissionGranted,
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
}: RouteEffectsOptions) {
  useEffect(() => {
    if (routeParams.hasImportedPrefill || permissionGranted) {
      return;
    }
    requestPermission();
  }, [permissionGranted, requestPermission, routeParams.hasImportedPrefill]);

  useEffect(() => {
    if (typeof routeParams.importedData !== 'string') {
      return;
    }

    const normalizedData = routeParams.importedData.trim();
    if (normalizedData.length === 0) {
      return;
    }

    const signature = `${normalizedData}|${routeParams.importedType || ''}`;
    if (processedImportedCodeRef.current === signature) {
      return;
    }

    processedImportedCodeRef.current = signature;
    clearDetectionBuffer();
    setScanMode('single');
    saveActions.setBatchItems([]);
    saveActions.setIsSavingSingle(false);
    setLocalError(null);
    setLabelError(null);
    documentImport.resetImportPreview();
    warnings.hideScanWarnings();
    setScanned(true);
    setScannedData(normalizedData);
    setScannedRawType(routeParams.importedType || '');
  }, [
    clearDetectionBuffer,
    documentImport,
    processedImportedCodeRef,
    routeParams,
    saveActions,
    setLabelError,
    setLocalError,
    setScanned,
    setScannedData,
    setScannedRawType,
    setScanMode,
    warnings,
  ]);

  useEffect(() => {
    if (routeParams.normalizedMode !== 'import') {
      return;
    }
    if (!canUseScanMode('import')) {
      setScanMode('single');
      setLocalError(t('qrManager.offlineFeatureError'));
      return;
    }
    setScanMode('import');
  }, [canUseScanMode, routeParams.normalizedMode, setLocalError, setScanMode, t]);
}
