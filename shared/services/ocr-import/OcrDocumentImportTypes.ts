export type OcrDocumentImportExpense = {
  description: string;
  amount: number;
  currency: string | null;
  date: string | null;
  time: string | null;
  documentType: 'receipt' | 'ticket' | 'invoice' | 'booking' | 'other';
  category: string | null;
  confidenceNotes?: string[];
};

export type OcrDocumentImportSavedCode = {
  data: string;
  label: string;
  category: string;
  type: 'qr' | 'barcode';
};

export type OcrDocumentImportCodeMetadata = {
  label: string;
  category: string;
};

export type OcrDocumentImportResponse = {
  success: boolean;
  expense: OcrDocumentImportExpense | null;
  codeMetadata: OcrDocumentImportCodeMetadata | null;
  savedCode: OcrDocumentImportSavedCode | null;
  error?: string | null;
  stage?: string | null;
  rawModelResponse?: unknown;
  provider?: 'gpt';
};
