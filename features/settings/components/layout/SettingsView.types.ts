import type { useSettingsController } from '@/features/settings/hooks/useSettingsController';
import type { SettingItem } from '@/features/settings/types/Settings';
import type { createSettingsViewStyles } from '@/features/settings/components/layout/SettingsView.styles';
import type { createSettingsChoiceModalStyles } from '@/features/settings/components/modals/SettingsChoiceModals.styles';
import type { createSettingsDataModalStyles } from '@/features/settings/components/modals/SettingsDataModals.styles';

export type SettingsViewProps = ReturnType<typeof useSettingsController>;
export type SettingsPresentationProps = SettingsViewProps & {
  styles: ReturnType<typeof createSettingsViewStyles> &
    ReturnType<typeof createSettingsChoiceModalStyles> &
    ReturnType<typeof createSettingsDataModalStyles>;
};

export type SettingsItemRowProps = {
  inModal?: boolean;
  item: SettingItem;
  styles: SettingsPresentationProps['styles'];
  theme: SettingsViewProps['theme'];
};

export type SettingsGroupsListProps = Pick<
  SettingsPresentationProps,
  | 'appMode'
  | 'handleCopySignedInEmail'
  | 'isAuthenticated'
  | 'settingsGroups'
  | 'signedInEmail'
  | 'styles'
  | 'theme'
>;

export type SettingsModalProps = Pick<
  SettingsPresentationProps,
  'insets' | 'styles' | 'theme' | 't'
>;
