import type { BarcodeScanningResult } from 'expo-camera';
import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

export type ScannableCodeType = CodeFormat;

export type GalleryDecodeSource =
  | 'android_mlkit'
  | 'android_zxing'
  | 'ios_vision'
  | 'expo_fallback';

export type GalleryDecodedCode = {
  data: string;
  format: CodeFormat;
  rawFormat?: string;
  source: GalleryDecodeSource;
  bounds?: unknown;
};

export type CodePrefetchMode = 'base' | 'search';

export type PrefetchedCodePage = {
  mode: CodePrefetchMode;
  signature: string;
  offset: number;
  items: SavedCode[];
  hasMore: boolean;
  nextOffset: number | null;
  totalCount: number;
  searchQueryText: string;
  categoryFilter: string;
};

export type QrCodeDetectionMetrics = {
  centerX: number;
  centerY: number;
  area: number;
};

export type QrCodeImageDetectionResult = {
  detections: BarcodeScanningResult[];
  hasMultipleDetections: boolean;
  hasAmbiguousSingleDetection: boolean;
};
