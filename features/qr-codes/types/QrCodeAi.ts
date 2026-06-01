export type BatchCodeCategory = 'receipts' | 'loyaltyCards' | 'tickets' | 'other';

export interface BatchCodeScanInput {
  data: string;
  detectedType?: string;
}

export interface BatchCodeAIResult {
  label: string;
  category: BatchCodeCategory;
  type: 'qr' | 'barcode';
}

export type QrCodeLabelFunctionRequestItem = {
  id?: string;
  data: string;
  type?: 'qr' | 'barcode';
};

export type QrCodeLabelFunctionRequest = {
  items: QrCodeLabelFunctionRequestItem[];
  locale?: string;
};

export type QrCodeLabelFunctionResponseItem = {
  id: string | null;
  label: string;
  category: string;
  type: 'qr' | 'barcode';
};

export type QrCodeLabelFunctionResponse =
  | { success: true; items: QrCodeLabelFunctionResponseItem[] }
  | { success: false; error: string };
