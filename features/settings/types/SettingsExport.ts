export type SettingsExportFormat = 'csv' | 'json';

export type SettingsExportRequest = {
  format: SettingsExportFormat;
};

export type SettingsExportMeta = {
  generatedAt: string;
  savedCodesTotalCount: number;
};

export type SettingsExportBackendFilePayload = {
  fileName: string;
  mimeType: string;
  content: string;
};

export type SettingsExportBackendZipFilePayload = {
  fileName: string;
  mimeType: string;
  contentBase64: string;
};

export type SettingsExportBackendJsonResponse = {
  success: true;
  format: 'json';
  file: SettingsExportBackendFilePayload;
};

export type SettingsExportBackendCsvResponse = {
  success: true;
  format: 'csv';
  meta: SettingsExportMeta;
  file: SettingsExportBackendZipFilePayload;
};

export type SettingsExportBackendErrorResponse = {
  success: false;
  error: string;
};

export type SettingsExportBackendResponse =
  | SettingsExportBackendJsonResponse
  | SettingsExportBackendCsvResponse
  | SettingsExportBackendErrorResponse;

export type SettingsExportTextFilePayload = {
  fileName: string;
  mimeType: string;
  contentEncoding: 'utf8';
  content: string;
};

export type SettingsExportBase64FilePayload = {
  fileName: string;
  mimeType: string;
  contentEncoding: 'base64';
  contentBase64: string;
};

export type SettingsExportFilePayload =
  | SettingsExportTextFilePayload
  | SettingsExportBase64FilePayload;

export type SettingsExportErrorCode =
  | 'request_failed'
  | 'invalid_response'
  | 'file_delivery_failed'
  | 'unknown';

export type SettingsExportResult =
  | {
      ok: true;
      format: SettingsExportFormat;
      fileName: string;
    }
  | {
      ok: false;
      code: SettingsExportErrorCode;
      debugMessage?: string;
    };

export type SettingsExportFileDeliveryOptions = {
  dialogTitle?: string;
};

export type SettingsExportFileDeliveryResult =
  | {
      ok: true;
      deliveredFileName: string;
    }
  | {
      ok: false;
      code: 'file_delivery_failed';
      debugMessage?: string;
    };
