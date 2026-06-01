import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';
import type { Json } from '@/supabase/database.types';

export type SavedCodeRow = {
  id: string;
  user_id: string;
  data: string;
  label: string | null;
  category: string | null;
  type: 'qr' | 'barcode';
  code_format: string | null;
  date_scanned: string | null;
  created_by_ai: boolean;
  metadata: Json | null;
  created_at: string;
  updated_at: string;
};

export type SavedCodeMutationPayload = {
  id?: string;
  data: string;
  label?: string;
  category?: string;
  type?: 'qr' | 'barcode';
  codeFormat?: CodeFormat | null;
  code_format?: CodeFormat | null;
  format?: CodeFormat | null;
  dateScanned?: string;
  createdByAi?: boolean;
};
