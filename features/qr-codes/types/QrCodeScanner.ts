export type QrCodeScannerMode = 'single' | 'batch' | 'import';

export type QrCodeScannerLayout = {
  width: number;
  height: number;
};

export type QrCodeScannerFrameSize = QrCodeScannerLayout;

export type QrCodeScannerFrameRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
