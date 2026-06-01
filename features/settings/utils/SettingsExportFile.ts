import * as Sharing from 'expo-sharing';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import type {
  SettingsExportFilePayload,
  SettingsExportFileDeliveryOptions,
  SettingsExportFileDeliveryResult,
} from '@/features/settings/types/SettingsExport';
import { isWeb } from '@/shared/utils/Platform';

const sanitizeFileName = (fileName: string): string => {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
};

const buildWebBlob = async (payload: SettingsExportFilePayload): Promise<Blob> => {
  if (payload.contentEncoding === 'utf8') {
    return new Blob([payload.content], { type: payload.mimeType });
  }

  const dataUrl = `data:${payload.mimeType};base64,${payload.contentBase64}`;
  const response = await fetch(dataUrl);
  return response.blob();
};

const downloadWebBlob = (fileName: string, blob: Blob): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const writeNativeExportFile = async (payload: SettingsExportFilePayload): Promise<string> => {
  const directory = FileSystemLegacy.documentDirectory;
  if (typeof directory !== 'string' || directory.length === 0) {
    throw new Error('Document directory is unavailable');
  }

  const fileUri = `${directory}${sanitizeFileName(payload.fileName)}`;
  if (payload.contentEncoding === 'utf8') {
    await FileSystemLegacy.writeAsStringAsync(fileUri, payload.content, {
      encoding: FileSystemLegacy.EncodingType.UTF8,
    });
    return fileUri;
  }

  await FileSystemLegacy.writeAsStringAsync(fileUri, payload.contentBase64, {
    encoding: FileSystemLegacy.EncodingType.Base64,
  });
  return fileUri;
};

export const deliverSettingsExportFile = async (
  payload: SettingsExportFilePayload,
  options?: SettingsExportFileDeliveryOptions,
): Promise<SettingsExportFileDeliveryResult> => {
  try {
    if (isWeb) {
      const blob = await buildWebBlob(payload);
      downloadWebBlob(payload.fileName, blob);
      return {
        ok: true,
        deliveredFileName: payload.fileName,
      };
    }

    const fileUri = await writeNativeExportFile(payload);
    const canShare = await Sharing.isAvailableAsync();

    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: payload.mimeType,
        dialogTitle: options?.dialogTitle ?? payload.fileName,
      });
      return {
        ok: true,
        deliveredFileName: payload.fileName,
      };
    }

    return {
      ok: true,
      deliveredFileName: payload.fileName,
    };
  } catch (error) {
    const debugMessage = error instanceof Error ? error.message : undefined;
    return {
      ok: false,
      code: 'file_delivery_failed',
      debugMessage,
    };
  }
};
