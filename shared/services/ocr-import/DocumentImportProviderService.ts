import type { OcrDocumentImportResponse } from '@/shared/services/ocr-import/OcrDocumentImportTypes';
import type { OpenAiDocumentImportResponse } from '@/shared/services/ocr-import/OpenAiDocumentImportTypes';
import { parseDocumentWithOpenAi } from '@/shared/services/ocr-import/OpenAiDocumentImportService';

type ParseDocumentOptions = {
  locale?: string;
  detectedCode?: {
    format?: string | null;
    type?: 'qr' | 'barcode' | null;
  } | null;
};

const normalizeProviderResponse = (
  response: OpenAiDocumentImportResponse,
): OcrDocumentImportResponse => ({
  success: response.success,
  expense: response.expense,
  codeMetadata: response.codeMetadata,
  savedCode: response.savedCode,
  error: response.error,
  stage: response.stage,
  rawModelResponse: response.rawModelResponse,
  provider: 'gpt',
});

export const parseDocumentWithOcrProvider = async (
  imageUri: string,
  options: ParseDocumentOptions = {},
): Promise<OcrDocumentImportResponse> => {
  const response = await parseDocumentWithOpenAi(imageUri, options);
  return normalizeProviderResponse(response);
};
