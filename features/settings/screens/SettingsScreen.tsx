import React from 'react';
import { SettingsView } from '@/features/settings/components/layout/SettingsView';
import { useSettingsController } from '@/features/settings/hooks/useSettingsController';

export default function SettingsScreen() {
  const controller = useSettingsController();

  return <SettingsView {...controller} />;
}
