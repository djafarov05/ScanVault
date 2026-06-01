import React from 'react';
import { QrCodeManagerView } from '@/features/qr-codes/components/manager/QrCodeManagerView';
import { useQrCodeManagerController } from '@/features/qr-codes/hooks/manager/controller/useQrCodeManagerController';

export default function QRManagerScreen() {
  const controller = useQrCodeManagerController();

  return <QrCodeManagerView {...controller} />;
}
