import React from 'react';
import { QrCodeScannerView } from '@/features/qr-codes/components/scanner/QrCodeScannerView';
import { useQrCodeScannerController } from '@/features/qr-codes/hooks/scanner/useQrCodeScannerController';

export default function ScannerScreen() {
  const controller = useQrCodeScannerController();

  return <QrCodeScannerView {...controller} />;
}
