import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';

export interface SavedCode {
  id: string;
  data: string;
  label: string;
  category: string;
  type: 'qr' | 'barcode';
  codeFormat?: CodeFormat | null;
  code_format?: CodeFormat | null;
  format?: CodeFormat | null;
  dateScanned: string;
  updatedAt?: string;
  deletedAt?: string | null;
  createdByAi?: boolean;
}
