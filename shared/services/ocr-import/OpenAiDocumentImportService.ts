import * as FileSystemLegacy from 'expo-file-system/legacy';
import { supabaseClient } from '@/supabase/client';
import { supabaseAnonKey, supabaseFunctionsUrl } from '@/supabase/config';
import type {
  OpenAiDocumentImportRequestPayload,
  OpenAiDocumentImportResponse,
} from '@/shared/services/ocr-import/OpenAiDocumentImportTypes';
import { isNative } from '@/shared/utils/Platform';
import {
  handleUnauthorizedSession,
  UNAUTHORIZED_SESSION_MESSAGE,
} from '@/shared/services/auth/UnauthorizedSessionService';
import { invokeProtectedSupabaseFunction } from '@/shared/services/supabase/ProtectedFunctionInvoke';
import { sanitizeText } from '@/shared/utils/Text';
import { normalizeEdgeResponse } from './OcrResponseMapper';

const EDGE_FUNCTION_NAME = 'ai-openai-document-import';

// This OCR import client service was refactored with GPT Codex-5.3 assistance (2026-05-21).
// Prompt: "Separate document import request handling, OCR response mapping, and error handling for the Scan Vault code import flow."
// The result was reviewed  and manually adjusted.
const EXTENSION_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.heic': 'image/heic',
  '.heif': 'image/heic',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const inferMimeTypeFromUri = (imageUri: string): string => {
  const base = imageUri.toLowerCase().split('?')[0] ?? '';
  for (const [ext, mime] of Object.entries(EXTENSION_MIME)) {
    if (base.endsWith(ext)) return mime;
  }
  return 'image/jpeg';
};

const getEdgeFunctionUrl = (): string => `${supabaseFunctionsUrl}/${EDGE_FUNCTION_NAME}`;

const getNativeUploadHeaders = async (input: {
  mimeType: string;
  fileName: string | null;
  locale?: string;
  detectedCode: OpenAiDocumentImportRequestPayload['detectedCode'];
}): Promise<Record<string, string>> => {
  const sessionResult = await supabaseClient.auth.getSession();
  const accessToken = sessionResult.data.session?.access_token || supabaseAnonKey;

  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': input.mimeType,
    Accept: 'application/json',
    'X-File-Name': input.fileName || '',
    'X-Locale': input.locale || '',
    'X-Detected-Code-Present': input.detectedCode.present ? 'true' : 'false',
    'X-Detected-Code-Format': input.detectedCode.format || '',
    'X-Detected-Code-Type': input.detectedCode.type || '',
  };
};

const parseUploadResponseBody = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

const parseDocumentWithNativeBackgroundUpload = async (
  imageUri: string,
  requestPayload: OpenAiDocumentImportRequestPayload,
): Promise<OpenAiDocumentImportResponse> => {
  const headers = await getNativeUploadHeaders({
    mimeType: requestPayload.mimeType || 'image/jpeg',
    fileName: requestPayload.fileName,
    locale: requestPayload.locale,
    detectedCode: requestPayload.detectedCode,
  });

  const uploadResult = await FileSystemLegacy.uploadAsync(getEdgeFunctionUrl(), imageUri, {
    headers,
    httpMethod: 'POST',
    sessionType: FileSystemLegacy.FileSystemSessionType.BACKGROUND,
    uploadType: FileSystemLegacy.FileSystemUploadType.BINARY_CONTENT,
  });

  const responsePayload = parseUploadResponseBody(uploadResult.body);

  if (uploadResult.status < 200 || uploadResult.status >= 300) {
    if (uploadResult.status === 401) {
      await handleUnauthorizedSession({ source: `edge:${EDGE_FUNCTION_NAME}` });
      return {
        success: false,
        expense: null,
        codeMetadata: null,
        savedCode: null,
        error: UNAUTHORIZED_SESSION_MESSAGE,
        stage: 'edge_request',
      };
    }

    const candidate = responsePayload as Record<string, unknown> | null;
    const message =
      candidate && typeof candidate.error === 'string'
        ? candidate.error
        : uploadResult.body || 'Document import request failed';

    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: `Edge function error (${uploadResult.status}): ${sanitizeText(message, 280)}`,
      stage: 'edge_request',
    };
  }

  return normalizeEdgeResponse(responsePayload);
};

const parseDocumentWithJsonInvoke = async (
  requestPayload: OpenAiDocumentImportRequestPayload,
): Promise<OpenAiDocumentImportResponse> => {
  const { data, error } = await invokeProtectedSupabaseFunction(EDGE_FUNCTION_NAME, {
    body: requestPayload,
  });

  if (error) {
    const status =
      typeof (error as { status?: unknown }).status === 'number'
        ? (error as { status: number }).status
        : null;

    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: `Edge function error${status ? ` (${status})` : ''}: ${error.message}`,
      stage: 'edge_request',
    };
  }

  return normalizeEdgeResponse(data);
};

export async function parseDocumentWithOpenAi(
  imageUri: string,
  options: {
    locale?: string;
    detectedCode?: {
      format?: string | null;
      type?: 'qr' | 'barcode' | null;
    } | null;
  } = {},
): Promise<OpenAiDocumentImportResponse> {
  const normalizedImageUri = sanitizeText(imageUri, 2000);

  if (!normalizedImageUri) {
    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: 'Image URI is required',
      stage: 'validate_input',
    };
  }

  try {
    const mimeType = inferMimeTypeFromUri(normalizedImageUri);
    const fileName = normalizedImageUri.split('/').pop() || null;
    const requestPayload: OpenAiDocumentImportRequestPayload = {
      imageBase64: '',
      mimeType,
      fileName,
      locale: sanitizeText(options.locale, 20) || undefined,
      detectedCode: {
        present: Boolean(options.detectedCode),
        format: options.detectedCode?.format ?? null,
        type: options.detectedCode?.type ?? null,
      },
    };

    if (!isNative) {
      requestPayload.imageBase64 = await FileSystemLegacy.readAsStringAsync(normalizedImageUri, {
        encoding: FileSystemLegacy.EncodingType.Base64,
      });
    }

    return isNative
      ? await parseDocumentWithNativeBackgroundUpload(normalizedImageUri, requestPayload)
      : await parseDocumentWithJsonInvoke(requestPayload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected OCR import failure';

    return {
      success: false,
      expense: null,
      codeMetadata: null,
      savedCode: null,
      error: message,
      stage: 'unexpected',
    };
  }
}
