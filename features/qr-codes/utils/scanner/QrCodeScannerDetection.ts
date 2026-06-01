import type { BarcodeScanningResult, BarcodeType } from 'expo-camera';
import { inferScannedCodeType } from '@/features/qr-codes/utils/format/QrCodeAi';
import {
  inferSavedCodeType,
  normalizeScannedCodeFormat,
  resolveSavedCodeFormat,
  SCANNABLE_CODE_TYPES,
  type CodeFormat,
} from '@/features/qr-codes/types/CodeFormat';
import { restoreScannedCodabarGuards } from '@/features/qr-codes/utils/format/Codabar';
import type {
  QrCodeScannerFrameRect,
  QrCodeScannerFrameSize,
  QrCodeScannerLayout,
  QrCodeScannerMode,
} from '@/features/qr-codes/types/QrCodeScanner';
import { isIos } from '@/shared/utils/Platform';

const IOS_FRAMELESS_BARCODE_FORMATS = new Set<CodeFormat>(['pdf417', 'code39', 'codabar']);

export const CAMERA_BARCODE_TYPES: BarcodeType[] = SCANNABLE_CODE_TYPES as unknown as BarcodeType[];

export const getScanKey = (value: string) => value.trim().toLowerCase();

export const getDetectionWindowMs = (mode: QrCodeScannerMode): number =>
  mode === 'batch' ? 560 : 360;

export const getScanFrameSize = (layout: QrCodeScannerLayout): QrCodeScannerFrameSize => {
  const fallbackWidth = 300;
  const fallbackHeight = 250;
  if (layout.width === 0 || layout.height === 0) {
    return { width: fallbackWidth, height: fallbackHeight };
  }

  const width = Math.min(Math.max(layout.width * 0.84, 280), 360);
  const height = Math.min(Math.max(layout.height * 0.36, 220), 300);
  return { width, height };
};

export const getScanFrameRect = (
  layout: QrCodeScannerLayout,
  frameSize: QrCodeScannerFrameSize,
): QrCodeScannerFrameRect | null => {
  if (layout.width === 0 || layout.height === 0) {
    return null;
  }

  const left = (layout.width - frameSize.width) / 2;
  const top = (layout.height - frameSize.height) / 2;
  return {
    left,
    top,
    right: left + frameSize.width,
    bottom: top + frameSize.height,
  };
};

export const resolveScannedCodeFormat = (
  rawType: string | null | undefined,
  data: string,
  aiType?: 'qr' | 'barcode',
): CodeFormat | null => {
  const normalizedFormat = normalizeScannedCodeFormat(rawType);
  if (normalizedFormat) {
    return normalizedFormat;
  }

  return resolveSavedCodeFormat({
    type: aiType || inferScannedCodeType(data, rawType ?? undefined),
    data,
  });
};

const getRawScanData = (scanResult: BarcodeScanningResult): string => {
  const rawValue = typeof scanResult.raw === 'string' ? scanResult.raw.trim() : '';
  return rawValue.length > 0 && rawValue.toLowerCase() !== 'null' ? rawValue : '';
};

const restoreIosCodabarGuards = (scanResult: BarcodeScanningResult, value: string): string => {
  if (!isIos || value.length === 0) {
    return value;
  }

  const normalizedFormat = normalizeScannedCodeFormat(scanResult.type);
  if (normalizedFormat !== 'codabar') {
    return value;
  }

  return restoreScannedCodabarGuards(value);
};

export const getNormalizedScanData = (scanResult: BarcodeScanningResult): string => {
  const displayData = typeof scanResult.data === 'string' ? scanResult.data.trim() : '';
  const decodedData = getRawScanData(scanResult) || displayData;
  return restoreIosCodabarGuards(scanResult, decodedData);
};

const getScanCenter = (scanResult: BarcodeScanningResult): { x: number; y: number } | null => {
  const cornerPoints = Array.isArray(scanResult.cornerPoints) ? scanResult.cornerPoints : [];
  const validPoints = cornerPoints.filter(
    (point) => typeof point?.x === 'number' && typeof point?.y === 'number',
  );
  if (validPoints.length > 0) {
    const center = validPoints.reduce(
      (acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }),
      { x: 0, y: 0 },
    );
    return {
      x: center.x / validPoints.length,
      y: center.y / validPoints.length,
    };
  }

  const bounds = scanResult.bounds as {
    origin?: { x?: number; y?: number };
    size?: { width?: number; height?: number };
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  };

  if (
    bounds?.origin &&
    bounds?.size &&
    typeof bounds.origin.x === 'number' &&
    typeof bounds.origin.y === 'number' &&
    typeof bounds.size.width === 'number' &&
    typeof bounds.size.height === 'number'
  ) {
    const width = Math.max(0, bounds.size.width);
    const height = Math.max(0, bounds.size.height);
    if (width <= 0 || height <= 0) {
      return null;
    }

    return {
      x: bounds.origin.x + width / 2,
      y: bounds.origin.y + height / 2,
    };
  }

  if (
    typeof bounds?.x === 'number' &&
    typeof bounds?.y === 'number' &&
    typeof bounds?.width === 'number' &&
    typeof bounds?.height === 'number'
  ) {
    const width = Math.max(0, bounds.width);
    const height = Math.max(0, bounds.height);
    if (width <= 0 || height <= 0) {
      return null;
    }

    return {
      x: bounds.x + width / 2,
      y: bounds.y + height / 2,
    };
  }

  return null;
};

const canAcceptIosFramelessDetection = (scanResult: BarcodeScanningResult): boolean => {
  if (!isIos) {
    return false;
  }

  const normalizedFormat = normalizeScannedCodeFormat(scanResult.type);
  return Boolean(normalizedFormat && IOS_FRAMELESS_BARCODE_FORMATS.has(normalizedFormat));
};

export const isDetectionInsideScanFrame = (
  scanResult: BarcodeScanningResult,
  scanFrameRect: QrCodeScannerFrameRect | null,
): boolean => {
  if (!scanFrameRect) {
    return true;
  }

  const center = getScanCenter(scanResult);
  if (!center) {
    return canAcceptIosFramelessDetection(scanResult);
  }

  return (
    center.x >= scanFrameRect.left &&
    center.x <= scanFrameRect.right &&
    center.y >= scanFrameRect.top &&
    center.y <= scanFrameRect.bottom
  );
};

export const getSavedCodeTypeFromFormat = (format: CodeFormat | null) => inferSavedCodeType(format);
