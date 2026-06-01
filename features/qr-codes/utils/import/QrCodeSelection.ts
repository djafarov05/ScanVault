import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';
import { QR_FORMATS } from '@/features/qr-codes/types/CodeFormat';
import type { GalleryDecodedCode } from '@/features/qr-codes/types/QrCodeManager';

export const getBoundsArea = (bounds: unknown): number => {
  const candidate = bounds as
    | {
        size?: { width?: number; height?: number };
        width?: number;
        height?: number;
      }
    | undefined;

  const width =
    typeof candidate?.size?.width === 'number'
      ? candidate.size.width
      : typeof candidate?.width === 'number'
        ? candidate.width
        : 0;
  const height =
    typeof candidate?.size?.height === 'number'
      ? candidate.size.height
      : typeof candidate?.height === 'number'
        ? candidate.height
        : 0;

  return Math.max(0, width) * Math.max(0, height);
};

export const selectPreferredGalleryCode = (
  codes: GalleryDecodedCode[],
  options?: { requestedFormats?: CodeFormat[]; preferRequestedFormats?: boolean },
): GalleryDecodedCode | null => {
  if (codes.length === 0) {
    return null;
  }

  const requestedFormatSet = new Set(options?.requestedFormats ?? []);
  const twoDimensionalFormats = new Set<CodeFormat>(QR_FORMATS);
  const priority = (code: GalleryDecodedCode): number => {
    if (options?.preferRequestedFormats && requestedFormatSet.has(code.format)) {
      return 0;
    }

    return twoDimensionalFormats.has(code.format) ? 1 : 2;
  };

  return [...codes].sort((a, b) => {
    const priorityDelta = priority(a) - priority(b);
    if (priorityDelta !== 0) return priorityDelta;
    return getBoundsArea(b.bounds) - getBoundsArea(a.bounds);
  })[0];
};
