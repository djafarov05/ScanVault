import type { GalleryDecodedCode } from '@/features/qr-codes/types/QrCodeManager';
import { buildSuggestedCodeLabel } from '@/features/qr-codes/utils/format/QrLabel';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { detectCodesInGalleryImage } from '@/features/qr-codes/utils/scanner/QrCodeManagerScan';
import { selectPreferredGalleryCode } from '@/features/qr-codes/utils/import/QrCodeSelection';

export type ImportedDocumentCodeMetadata = {
  label?: string | null;
  category?: string | null;
};

const DEFAULT_CODE_CATEGORY = 'other';
const DEFAULT_CODE_LABEL = 'Saved Code';

export const normalizeImportedCodeCategoryForStorage = (value: string): string => {
  return normalizeQrCodeCategory(value);
};

export const selectPrimaryDocumentCode = (
  codes: GalleryDecodedCode[],
): GalleryDecodedCode | null => {
  return selectPreferredGalleryCode(codes);
};

export const detectPrimaryDocumentCode = async (params: {
  uri: string;
  width?: number;
  height?: number;
}): Promise<GalleryDecodedCode | null> => {
  try {
    const codes = await detectCodesInGalleryImage(params);
    return selectPrimaryDocumentCode(codes);
  } catch {
    return null;
  }
};

export const getImportedDocumentCodeLabel = (
  code: GalleryDecodedCode,
  metadata?: ImportedDocumentCodeMetadata | null,
): string => {
  const aiLabel = String(metadata?.label ?? '')
    .trim()
    .slice(0, 100);
  if (aiLabel.length > 0) {
    return aiLabel;
  }

  return (
    buildSuggestedCodeLabel({
      rawData: code.data,
      categoryLabel: DEFAULT_CODE_LABEL,
    }).slice(0, 100) || DEFAULT_CODE_LABEL
  );
};

export const getImportedDocumentCodeCategory = (
  metadata?: ImportedDocumentCodeMetadata | null,
): string => {
  return String(metadata?.category ?? '').trim() || DEFAULT_CODE_CATEGORY;
};
