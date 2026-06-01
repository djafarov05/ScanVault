import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';

export interface QRCodeCardProps {
  code: SavedCode;
  languageCode: string;
  onEditCode?: (code: SavedCode) => void;
  onDeleteCode: (codeId: string) => void;
  swipeInteractionsEnabled?: boolean;
  isDeleting?: boolean;
}

export interface QRCodeDisplayProps {
  data: string;
  size: number;
  type: 'qr' | 'barcode';
  codeFormat: CodeFormat | null;
  displayWidth?: number;
  displayHeight?: number;
  isRotatedLinearBarcode?: boolean;
  showDataText?: boolean;
}

export interface BarcodeBar {
  width: number;
  color: string;
}
