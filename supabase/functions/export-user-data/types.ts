import type { Database } from '../../database.types.ts';

export type ExportFormat = 'json' | 'csv';

export type ExportRequest = {
  format: ExportFormat;
};

export type ExportMeta = {
  generatedAt: string;
  savedCodesTotalCount: number;
};

export type ExportFilePayload = {
  fileName: string;
  mimeType: string;
  content: string;
};

export type ExportZipFilePayload = {
  fileName: string;
  mimeType: string;
  contentBase64: string;
};

export type ExportJsonContent = {
  meta: ExportMeta;
  savedCodes: Database['public']['Tables']['saved_codes']['Row'][];
};

export type ExportSuccessResponse =
  | {
      success: true;
      format: 'json';
      file: ExportFilePayload;
    }
  | {
      success: true;
      format: 'csv';
      meta: ExportMeta;
      file: ExportZipFilePayload;
    };

export type ExportErrorResponse = {
  success: false;
  error: string;
};

export type ExportResponse = ExportSuccessResponse | ExportErrorResponse;

export type SavedCodeExportRow = Database['public']['Tables']['saved_codes']['Row'];
