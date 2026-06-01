import { requireNativeModule } from 'expo-modules-core';
import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';

export type NativeGalleryDecodedCode = {
  data?: unknown;
  raw?: unknown;
  rawFormat?: unknown;
  format?: unknown;
  source?: unknown;
  bounds?: unknown;
};

type NativeGalleryBarcodeScannerModule = {
  decodeGalleryImageAsync: (
    uri: string,
    requestedFormats?: CodeFormat[],
  ) => Promise<NativeGalleryDecodedCode[]>;
};

const MODULE_NAME = 'AndroidGalleryBarcodeDecoder';

const getNativeModule = (): NativeGalleryBarcodeScannerModule | null => {
  try {
    return requireNativeModule<NativeGalleryBarcodeScannerModule>(MODULE_NAME);
  } catch {
    return null;
  }
};

export const decodeGalleryImageWithNativeScanner = async (
  uri: string,
  requestedFormats?: CodeFormat[],
): Promise<NativeGalleryDecodedCode[]> => {
  const nativeModule = getNativeModule();
  if (!nativeModule) {
    return [];
  }

  const result = await nativeModule.decodeGalleryImageAsync(uri, requestedFormats);
  return Array.isArray(result) ? result : [];
};
