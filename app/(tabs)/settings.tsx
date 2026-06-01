import React from 'react';
import SettingsScreen from '@/features/settings/screens/SettingsScreen';
import { TabSceneTransition } from '@/shared/components/TabSceneTransition';

export default function SettingsTabScreen() {
  return (
    <TabSceneTransition>
      <SettingsScreen />
    </TabSceneTransition>
  );
}
