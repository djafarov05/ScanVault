import * as ImagePicker from 'expo-image-picker';
import type { QrCodeGalleryImportResult } from '@/features/qr-codes/types/QrCodeManagerImport';
import { detectCodesInGalleryImage } from '@/features/qr-codes/utils/scanner/QrCodeManagerScan';
import { selectPreferredGalleryCode } from '@/features/qr-codes/utils/import/QrCodeSelection';
import { isAndroid } from '@/shared/utils/Platform';

export async function importQrCodeFromGallery(): Promise<QrCodeGalleryImportResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { type: 'error', key: 'qrManager.galleryPermissionRequired' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
      legacy: isAndroid,
      base64: false,
    });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return { type: 'cancelled' };
    }

    const pickedAsset = result.assets[0];
    const detections = await detectCodesInGalleryImage({
      uri: pickedAsset.uri,
      width: pickedAsset.width,
      height: pickedAsset.height,
    });

    if (detections.length === 0) {
      return { type: 'error', key: 'qrManager.galleryNoCodeFound' };
    }

    const selectedCode = selectPreferredGalleryCode(detections);
    if (!selectedCode) {
      return { type: 'error', key: 'qrManager.galleryUnableToReadCode' };
    }

    return {
      type: 'success',
      importedData: selectedCode.data,
      importedType: selectedCode.format,
    };
  } catch (error) {
    return { type: 'error', key: 'qrManager.galleryImportFailed', error };
  }
}
