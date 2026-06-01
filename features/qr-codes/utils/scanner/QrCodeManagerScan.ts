import { scanFromURLAsync, type BarcodeScanningResult, type BarcodeType } from 'expo-camera';
import type {
  GalleryDecodedCode,
  QrCodeImageDetectionResult,
} from '@/features/qr-codes/types/QrCodeManager';
import {
  SCANNABLE_CODE_TYPES,
  normalizeScannedFormat,
  type CodeFormat,
} from '@/features/qr-codes/types/CodeFormat';
import {
  hasCodabarGuards,
  restoreScannedCodabarGuards,
} from '@/features/qr-codes/utils/format/Codabar';
import {
  decodeGalleryImageWithNativeScanner,
  type NativeGalleryDecodedCode,
} from '@/features/qr-codes/services/NativeAndroidGalleryBarcodeScanner';
import { validateImportedCode } from '@/features/qr-codes/utils/validation/codeImportValidators';
import { isAndroid, isIos } from '@/shared/utils/Platform';

const getRawScanData = (detection: BarcodeScanningResult): string => {
  const rawValue = typeof detection.raw === 'string' ? detection.raw.trim() : '';
  return rawValue.length > 0 && rawValue.toLowerCase() !== 'null' ? rawValue : '';
};

const getDecodedScanData = (detection: BarcodeScanningResult): string => {
  const rawData = getRawScanData(detection);
  if (rawData.length > 0) {
    return isIos && normalizeScannedFormat(detection.type) === 'codabar'
      ? restoreScannedCodabarGuards(rawData)
      : rawData;
  }

  const decodedData = typeof detection.data === 'string' ? detection.data.trim() : '';
  if (
    isIos &&
    decodedData.length > 0 &&
    normalizeScannedFormat(detection.type) === 'codabar' &&
    !hasCodabarGuards(decodedData)
  ) {
    return restoreScannedCodabarGuards(decodedData);
  }

  return decodedData;
};

const normalizeRequestedFormats = (formats?: CodeFormat[]): CodeFormat[] => {
  if (!Array.isArray(formats) || formats.length === 0) {
    return SCANNABLE_CODE_TYPES;
  }

  const requested = formats.filter((format): format is CodeFormat =>
    SCANNABLE_CODE_TYPES.includes(format),
  );
  return requested.length > 0 ? Array.from(new Set(requested)) : SCANNABLE_CODE_TYPES;
};

const normalizeNativeResult = (
  item: NativeGalleryDecodedCode,
  params: {
    uri: string;
    width?: number;
    height?: number;
    requestedFormats: Set<CodeFormat>;
  },
): GalleryDecodedCode | null => {
  const rawFormat = item.format ?? item.rawFormat;
  const source =
    item.source === 'android_zxing' ||
    item.source === 'android_mlkit' ||
    item.source === 'ios_vision'
      ? item.source
      : isAndroid
        ? 'android_mlkit'
        : isIos
          ? 'ios_vision'
          : 'expo_fallback';
  const normalizedFormat = normalizeScannedFormat(rawFormat);
  const validation =
    normalizedFormat && params.requestedFormats.has(normalizedFormat)
      ? validateImportedCode(normalizedFormat, item.data ?? item.raw)
      : { valid: false, reason: normalizedFormat ? 'format_not_requested' : 'unknown_format' };

  if (!normalizedFormat || !validation.valid || typeof validation.data !== 'string') {
    return null;
  }

  return {
    data: validation.data,
    format: normalizedFormat,
    rawFormat:
      typeof item.rawFormat === 'string'
        ? item.rawFormat
        : typeof rawFormat === 'string'
          ? rawFormat
          : String(rawFormat || ''),
    source,
    bounds: item.bounds,
  };
};

const normalizeExpoResult = (
  item: BarcodeScanningResult,
  params: {
    uri: string;
    width?: number;
    height?: number;
    requestedFormats: Set<CodeFormat>;
  },
): GalleryDecodedCode | null => {
  const rawFormat = item.type;
  const normalizedFormat = normalizeScannedFormat(rawFormat);
  const decodedData = getDecodedScanData(item);
  const validation =
    normalizedFormat && params.requestedFormats.has(normalizedFormat)
      ? validateImportedCode(normalizedFormat, decodedData)
      : { valid: false, reason: normalizedFormat ? 'format_not_requested' : 'unknown_format' };

  if (!normalizedFormat || !validation.valid || typeof validation.data !== 'string') {
    return null;
  }

  return {
    data: validation.data,
    format: normalizedFormat,
    rawFormat: typeof rawFormat === 'string' ? rawFormat : String(rawFormat || ''),
    source: 'expo_fallback',
    bounds: item.bounds,
  };
};

const dedupeGalleryCodes = (codes: GalleryDecodedCode[]): GalleryDecodedCode[] => {
  const uniqueCodes = new Map<string, GalleryDecodedCode>();
  for (const code of codes) {
    const key = `${code.format}|${code.data}`;
    if (!uniqueCodes.has(key)) {
      uniqueCodes.set(key, code);
    }
  }
  return Array.from(uniqueCodes.values());
};

const runExpoFallback = async (
  uri: string,
  params: {
    width?: number;
    height?: number;
    requestedFormats: Set<CodeFormat>;
    requestedFormatList: CodeFormat[];
  },
): Promise<GalleryDecodedCode[]> => {
  try {
    const result = await scanFromURLAsync(
      uri,
      params.requestedFormatList as unknown as BarcodeType[],
    );
    if (!Array.isArray(result)) {
      return [];
    }

    return result
      .map((item) =>
        normalizeExpoResult(item, {
          uri,
          width: params.width,
          height: params.height,
          requestedFormats: params.requestedFormats,
        }),
      )
      .filter((item): item is GalleryDecodedCode => Boolean(item));
  } catch {
    return [];
  }
};

export const detectCodesInGalleryImage = async (params: {
  uri: string;
  width?: number;
  height?: number;
  requestedFormats?: CodeFormat[];
}): Promise<GalleryDecodedCode[]> => {
  const requestedFormatList = normalizeRequestedFormats(params.requestedFormats);
  const requestedFormats = new Set(requestedFormatList);

  const nativeResults = await decodeGalleryImageWithNativeScanner(params.uri, requestedFormatList);
  const nativeCodes = nativeResults
    .map((item) =>
      normalizeNativeResult(item, {
        uri: params.uri,
        width: params.width,
        height: params.height,
        requestedFormats,
      }),
    )
    .filter((item): item is GalleryDecodedCode => Boolean(item));

  if (nativeCodes.length > 0) {
    return dedupeGalleryCodes(nativeCodes);
  }

  const fallbackCodes = await runExpoFallback(params.uri, {
    width: params.width,
    height: params.height,
    requestedFormats,
    requestedFormatList,
  });
  return dedupeGalleryCodes(fallbackCodes);
};

export const detectCodesInImage = async (
  imageUri: string,
  imageWidth?: number,
  imageHeight?: number,
): Promise<QrCodeImageDetectionResult> => {
  const detections = await detectCodesInGalleryImage({
    uri: imageUri,
    width: imageWidth,
    height: imageHeight,
  });

  return {
    detections: detections.map(
      (detection) =>
        ({
          data: detection.data,
          type: detection.format,
          bounds: detection.bounds,
        }) as BarcodeScanningResult,
    ),
    hasMultipleDetections: detections.length > 1,
    hasAmbiguousSingleDetection: false,
  };
};
