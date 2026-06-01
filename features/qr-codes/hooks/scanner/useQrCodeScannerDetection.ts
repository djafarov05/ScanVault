import { useCallback, useEffect, useRef } from 'react';
import type { BarcodeScanningResult } from 'expo-camera';
import type {
  QrCodeScannerFrameRect,
  QrCodeScannerMode,
} from '@/features/qr-codes/types/QrCodeScanner';
import {
  getDetectionWindowMs,
  getNormalizedScanData,
  isDetectionInsideScanFrame,
} from '@/features/qr-codes/utils/scanner/QrCodeScannerDetection';

type DetectionOptions = {
  isImportMode: boolean;
  isSavingBatch: () => boolean;
  scanFrameRect: QrCodeScannerFrameRect | null;
  scanMode: QrCodeScannerMode;
  scanned: boolean;
  hideScanWarnings: () => void;
  setLabelError: (value: string | null) => void;
  setLocalError: (value: string | null) => void;
  setScanned: (value: boolean) => void;
  setScannedData: (value: string) => void;
  setScannedRawType: (value: string) => void;
  showFrameWarning: () => void;
  showMultipleWarning: () => void;
};

export function useQrCodeScannerDetection({
  hideScanWarnings,
  isImportMode,
  isSavingBatch,
  scanFrameRect,
  scanMode,
  scanned,
  setLabelError,
  setLocalError,
  setScanned,
  setScannedData,
  setScannedRawType,
  showFrameWarning,
  showMultipleWarning,
}: DetectionOptions) {
  const detectionKeysRef = useRef<Set<string>>(new Set());
  const detectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstDetectionRef = useRef<{ data: string; type: string }>({ data: '', type: '' });

  const clearDetectionBuffer = useCallback(() => {
    detectionKeysRef.current.clear();
    firstDetectionRef.current = { data: '', type: '' };
    if (detectionTimerRef.current) {
      clearTimeout(detectionTimerRef.current);
      detectionTimerRef.current = null;
    }
  }, []);

  const handleBarCodeScanned = useCallback(
    (scanResult: BarcodeScanningResult) => {
      if (isImportMode || scanned || isSavingBatch()) {
        return;
      }

      const normalizedData = getNormalizedScanData(scanResult);
      if (normalizedData.length === 0) {
        return;
      }

      if (!isDetectionInsideScanFrame(scanResult, scanFrameRect)) {
        showFrameWarning();
        return;
      }

      detectionKeysRef.current.add(normalizedData.toLowerCase());

      if (detectionTimerRef.current && detectionKeysRef.current.size > 1) {
        clearDetectionBuffer();
        setLocalError(null);
        showMultipleWarning();
        return;
      }

      if (detectionTimerRef.current) {
        return;
      }

      firstDetectionRef.current = { data: normalizedData, type: scanResult.type || '' };
      detectionTimerRef.current = setTimeout(() => {
        const detectedCount = detectionKeysRef.current.size;
        const firstDetection = firstDetectionRef.current;
        clearDetectionBuffer();

        if (detectedCount > 1) {
          setLocalError(null);
          showMultipleWarning();
          return;
        }

        setLocalError(null);
        setLabelError(null);
        hideScanWarnings();
        setScanned(true);
        setScannedData(firstDetection.data);
        setScannedRawType(firstDetection.type || '');
      }, getDetectionWindowMs(scanMode));
    },
    [
      clearDetectionBuffer,
      hideScanWarnings,
      isImportMode,
      isSavingBatch,
      scanFrameRect,
      scanMode,
      scanned,
      setLabelError,
      setLocalError,
      setScanned,
      setScannedData,
      setScannedRawType,
      showFrameWarning,
      showMultipleWarning,
    ],
  );

  useEffect(() => {
    return () => {
      clearDetectionBuffer();
    };
  }, [clearDetectionBuffer]);

  return {
    clearDetectionBuffer,
    handleBarCodeScanned,
  };
}
