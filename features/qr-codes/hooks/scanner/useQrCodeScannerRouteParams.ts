import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';

const DEFAULT_CODE_CATEGORY = 'receipts';
const MAX_ROUTE_CATEGORY_LENGTH = 100;

const getRouteString = (value: string | string[] | undefined) =>
  typeof value === 'string' ? value.trim() : '';

const getInitialCategory = (category: string | string[] | undefined) => {
  const normalized = getRouteString(category);
  return normalized.length > 0 && normalized.length <= MAX_ROUTE_CATEGORY_LENGTH
    ? normalizeQrCodeCategory(normalized)
    : DEFAULT_CODE_CATEGORY;
};

export function useQrCodeScannerRouteParams() {
  const params = useLocalSearchParams<{
    category?: string;
    importedData?: string;
    importedType?: string;
    mode?: string;
    importedImageUri?: string;
  }>();

  return useMemo(() => {
    const normalizedImportedData = getRouteString(params.importedData);
    const normalizedImportedType =
      typeof params.importedType === 'string' ? params.importedType : '';
    const hasImportedPrefill = normalizedImportedData.length > 0;

    return {
      importedData: params.importedData,
      importedType: params.importedType,
      initialCategory: getInitialCategory(params.category),
      normalizedImportedData,
      normalizedImportedImageUri: getRouteString(params.importedImageUri),
      normalizedImportedType,
      normalizedMode: getRouteString(params.mode).toLowerCase(),
      hasImportedImagePrefill: getRouteString(params.importedImageUri).length > 0,
      hasImportedPrefill,
      importedPrefillSignature: hasImportedPrefill
        ? `${normalizedImportedData}|${normalizedImportedType}`
        : '',
    };
  }, [params]);
}
