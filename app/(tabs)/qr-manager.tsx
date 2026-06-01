import React from 'react';
import QrCodeManagerScreen from '@/features/qr-codes/screens/QrCodeManagerScreen';
import { TabSceneTransition } from '@/shared/components/TabSceneTransition';

export default function QrManagerTabScreen() {
  return (
    <TabSceneTransition>
      <QrCodeManagerScreen />
    </TabSceneTransition>
  );
}
