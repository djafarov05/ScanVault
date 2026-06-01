import React from 'react';
import { ScrollView, Text } from 'react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { SettingsItemRow } from '@/features/settings/components/items/SettingsItemRow';
import { SettingsModalFrame } from '@/features/settings/components/modals/SettingsModalFrame';
import type {
  SettingsModalProps,
  SettingsViewProps,
} from '@/features/settings/components/layout/SettingsView.types';

type SettingsInteractionSettingsModalProps = SettingsModalProps &
  Pick<
    SettingsViewProps,
    'interactionSettingsItems' | 'setShowInteractionSettingsModal' | 'showInteractionSettingsModal'
  >;

export function SettingsInteractionSettingsModal({
  insets,
  interactionSettingsItems,
  setShowInteractionSettingsModal,
  showInteractionSettingsModal,
  styles,
  t,
  theme,
}: SettingsInteractionSettingsModalProps) {
  if (!showInteractionSettingsModal) {
    return null;
  }

  const close = () => setShowInteractionSettingsModal(false);

  return (
    <SettingsModalFrame
      visible={showInteractionSettingsModal}
      styles={styles}
      insets={insets}
      blurStyle={styles.interactionSettingsBlur}
      overlayStyle={styles.interactionSettingsOverlay}
      onBackdropPress={close}
    >
      <ModalEntrance>
        <GlassSurface style={styles.interactionSettingsContent}>
          <Text style={styles.themePickerTitle}>{t('settings.interactionSettings')}</Text>
          <Text style={styles.themePickerSubtitle}>
            {t('settings.interactionSettingsSubtitle')}
          </Text>
          <ScrollView
            style={styles.interactionSettingsList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.interactionSettingsListContent}
          >
            {interactionSettingsItems.map((item) => (
              <SettingsItemRow key={item.id} inModal item={item} styles={styles} theme={theme} />
            ))}
          </ScrollView>
        </GlassSurface>
      </ModalEntrance>
    </SettingsModalFrame>
  );
}
