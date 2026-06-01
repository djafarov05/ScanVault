import { manipulateAsync, SaveFormat, type Action } from 'expo-image-manipulator';
import type { ImagePickerAsset } from 'expo-image-picker';

const OCR_GALLERY_MAX_LONGEST_EDGE = 1600;
const OCR_GALLERY_JPEG_COMPRESS_QUALITY = 0.8;

type OcrImageMeta = {
  mimeType: string | null;
  extension: string | null;
  width: number | null;
  height: number | null;
};

export type OcrNormalizedGalleryImage = {
  normalizedUri: string;
  original: OcrImageMeta;
  converted: OcrImageMeta & {
    resized: boolean;
    compressQuality: number;
    maxLongestEdge: number;
  };
};

const inferFileExtension = (value: string | null | undefined): string | null => {
  const normalized = String(value || '')
    .trim()
    .toLowerCase();

  if (!normalized) {
    return null;
  }

  const filePart = normalized.split('?')[0] || normalized;
  const dotIndex = filePart.lastIndexOf('.');
  if (dotIndex < 0 || dotIndex === filePart.length - 1) {
    return null;
  }

  return filePart.slice(dotIndex + 1);
};

const getResizeTarget = (
  width: number | undefined,
  height: number | undefined,
): { width: number; height: number } | null => {
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return null;
  }

  const normalizedWidth = Number(width);
  const normalizedHeight = Number(height);
  const longestEdge = Math.max(normalizedWidth, normalizedHeight);
  if (longestEdge <= OCR_GALLERY_MAX_LONGEST_EDGE) {
    return null;
  }

  const scale = OCR_GALLERY_MAX_LONGEST_EDGE / longestEdge;
  return {
    width: Math.max(1, Math.round(normalizedWidth * scale)),
    height: Math.max(1, Math.round(normalizedHeight * scale)),
  };
};

export async function normalizeOcrGalleryImageToJpeg(
  asset: ImagePickerAsset,
): Promise<OcrNormalizedGalleryImage> {
  const resizeTarget = getResizeTarget(asset.width, asset.height);
  const actions: Action[] = resizeTarget ? [{ resize: resizeTarget }] : [];

  const converted = await manipulateAsync(asset.uri, actions, {
    base64: false,
    compress: OCR_GALLERY_JPEG_COMPRESS_QUALITY,
    format: SaveFormat.JPEG,
  });

  return {
    normalizedUri: converted.uri,
    original: {
      mimeType: asset.mimeType || null,
      extension: inferFileExtension(asset.fileName || asset.uri),
      width: typeof asset.width === 'number' ? asset.width : null,
      height: typeof asset.height === 'number' ? asset.height : null,
    },
    converted: {
      mimeType: 'image/jpeg',
      extension: inferFileExtension(converted.uri) || 'jpg',
      width: typeof converted.width === 'number' ? converted.width : null,
      height: typeof converted.height === 'number' ? converted.height : null,
      resized: Boolean(resizeTarget),
      compressQuality: OCR_GALLERY_JPEG_COMPRESS_QUALITY,
      maxLongestEdge: OCR_GALLERY_MAX_LONGEST_EDGE,
    },
  };
}
