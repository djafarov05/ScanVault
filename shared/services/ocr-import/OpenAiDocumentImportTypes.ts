export type OpenAiDocumentImportExpense = {
  description: string;
  amount: number;
  currency: string | null;
  date: string | null;
  time: string | null;
  documentType: 'receipt' | 'ticket' | 'invoice' | 'booking' | 'other';
  category: string | null;
  confidenceNotes?: string[];
};

export type OpenAiDocumentImportSavedCode = {
  data: string;
  label: string;
  category: string;
  type: 'qr' | 'barcode';
};

export type OpenAiDocumentImportCodeMetadata = {
  label: string;
  category: string;
};

export type OpenAiDocumentImportResponse = {
  success: boolean;
  expense: OpenAiDocumentImportExpense | null;
  codeMetadata: OpenAiDocumentImportCodeMetadata | null;
  savedCode: OpenAiDocumentImportSavedCode | null;
  error?: string | null;
  stage?: string | null;
  rawModelResponse?: unknown;
};

export type OpenAiDocumentImportRequestPayload = {
  imageBase64: string;
  mimeType: string | null;
  fileName: string | null;
  locale?: string;
  detectedCode: {
    present: boolean;
    format: string | null;
    type: 'qr' | 'barcode' | null;
  };
};
