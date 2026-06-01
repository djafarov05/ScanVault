export type QrCodeGalleryImportErrorKey =
  | 'qrManager.galleryPermissionRequired'
  | 'qrManager.galleryNoCodeFound'
  | 'qrManager.galleryMultipleCodesFound'
  | 'qrManager.galleryUnableToReadCode'
  | 'qrManager.galleryImportFailed';

export type QrCodeGalleryImportResult =
  | {
      type: 'cancelled';
    }
  | {
      type: 'error';
      key: QrCodeGalleryImportErrorKey;
      error?: unknown;
    }
  | {
      type: 'success';
      importedData: string;
      importedType: string;
    };
