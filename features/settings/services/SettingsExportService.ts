import { deliverSettingsExportFile } from '@/features/settings/utils/SettingsExportFile';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
import type {
  SettingsExportBackendCsvResponse,
  SettingsExportBackendFilePayload,
  SettingsExportBackendJsonResponse,
  SettingsExportBackendZipFilePayload,
  SettingsExportBackendResponse,
  SettingsExportErrorCode,
  SettingsExportFilePayload,
  SettingsExportRequest,
  SettingsExportResult,
} from '@/features/settings/types/SettingsExport';

class SettingsExportServiceError extends Error {
  code: SettingsExportErrorCode;

  constructor(code: SettingsExportErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isBackendFilePayload = (value: unknown): value is SettingsExportBackendFilePayload => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.fileName) &&
    isNonEmptyString(value.mimeType) &&
    typeof value.content === 'string'
  );
};

const isExportMeta = (value: unknown): boolean => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.generatedAt) &&
    typeof value.savedCodesTotalCount === 'number' &&
    Number.isFinite(value.savedCodesTotalCount)
  );
};

const isBackendZipPayload = (value: unknown): value is SettingsExportBackendZipFilePayload => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.fileName) &&
    isNonEmptyString(value.mimeType) &&
    isNonEmptyString(value.contentBase64)
  );
};

const isJsonSuccessResponse = (value: unknown): value is SettingsExportBackendJsonResponse => {
  if (!isRecord(value)) {
    return false;
  }

  return value.success === true && value.format === 'json' && isBackendFilePayload(value.file);
};

const isCsvSuccessResponse = (value: unknown): value is SettingsExportBackendCsvResponse => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.success === true &&
    value.format === 'csv' &&
    isExportMeta(value.meta) &&
    isBackendZipPayload(value.file)
  );
};

const isErrorResponse = (value: unknown): value is { success: false; error: string } => {
  if (!isRecord(value)) {
    return false;
  }
  return value.success === false && typeof value.error === 'string';
};

const normalizeFilePayload = (
  file: SettingsExportBackendFilePayload,
): SettingsExportFilePayload => {
  return {
    fileName: file.fileName,
    mimeType: file.mimeType,
    contentEncoding: 'utf8',
    content: file.content,
  };
};

const requestSettingsExportFromBackend = async (
  request: SettingsExportRequest,
): Promise<SettingsExportBackendResponse> => {
  const { data, error } = await invokeProtectedSupabaseFunction<SettingsExportBackendResponse>(
    'export-user-data',
    {
      body: { format: request.format },
    },
  );

  if (error) {
    throw new SettingsExportServiceError(
      'request_failed',
      error.message || 'Failed to invoke export-user-data',
    );
  }

  if (!isRecord(data)) {
    throw new SettingsExportServiceError(
      'invalid_response',
      'Export function returned an invalid payload',
    );
  }

  return data as SettingsExportBackendResponse;
};

const normalizeExportPayload = (
  response: SettingsExportBackendResponse,
  requestedFormat: SettingsExportRequest['format'],
): SettingsExportFilePayload => {
  if (isErrorResponse(response)) {
    throw new SettingsExportServiceError(
      'request_failed',
      response.error || 'Export request failed',
    );
  }

  if (isJsonSuccessResponse(response)) {
    if (requestedFormat !== 'json') {
      throw new SettingsExportServiceError('invalid_response', 'Export response format mismatch');
    }
    return normalizeFilePayload(response.file);
  }

  if (isCsvSuccessResponse(response)) {
    if (requestedFormat !== 'csv') {
      throw new SettingsExportServiceError('invalid_response', 'Export response format mismatch');
    }
    return {
      fileName: response.file.fileName,
      mimeType: response.file.mimeType,
      contentEncoding: 'base64',
      contentBase64: response.file.contentBase64,
    };
  }

  throw new SettingsExportServiceError(
    'invalid_response',
    'Export function returned an unexpected response shape',
  );
};

export const startSettingsExport = async (
  request: SettingsExportRequest,
): Promise<SettingsExportResult> => {
  try {
    const response = await requestSettingsExportFromBackend(request);
    const file = normalizeExportPayload(response, request.format);

    const deliveryResult = await deliverSettingsExportFile(file);

    if (!deliveryResult.ok) {
      return {
        ok: false,
        code: deliveryResult.code,
        debugMessage: deliveryResult.debugMessage,
      };
    }

    return {
      ok: true,
      format: request.format,
      fileName: deliveryResult.deliveredFileName,
    };
  } catch (error) {
    if (error instanceof SettingsExportServiceError) {
      return {
        ok: false,
        code: error.code,
        debugMessage: error.message,
      };
    }

    const debugMessage = error instanceof Error ? error.message : undefined;
    return {
      ok: false,
      code: 'unknown',
      debugMessage,
    };
  }
};
