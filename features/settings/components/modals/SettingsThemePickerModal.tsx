import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { SettingsModalFrame } from '@/features/settings/components/modals/SettingsModalFrame';
import type {
  SettingsModalProps,
  SettingsViewProps,
} from '@/features/settings/components/layout/SettingsView.types';

type SettingsThemePickerModalProps = SettingsModalProps &
  Pick<
    SettingsViewProps,
    'handleSelectTheme' | 'setShowThemePicker' | 'showThemePicker' | 'themeId' | 'themeOptions'
  >;

export function SettingsThemePickerModal({
  handleSelectTheme,
  insets,
  setShowThemePicker,
  showThemePicker,
  styles,
  t,
  theme,
  themeId,
  themeOptions,
}: SettingsThemePickerModalProps) {
  if (!showThemePicker) {
    return null;
  }

  const close = () => setShowThemePicker(false);

  return (
    <SettingsModalFrame
      visible={showThemePicker}
      styles={styles}
      insets={insets}
      blurStyle={styles.themePickerBlur}
      overlayStyle={styles.themePickerOverlay}
      onBackdropPress={close}
    >
      <ModalEntrance>
        <GlassSurface style={styles.themePickerContent}>
          <Text style={styles.themePickerTitle}>{t('settings.theme')}</Text>
          <Text style={styles.themePickerSubtitle}>{t('settings.themePickerSubtitle')}</Text>
          {themeOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.themeOption, option.id === themeId && styles.themeOptionActive]}
              onPress={() => handleSelectTheme(option.id)}
            >
              <View style={styles.themeOptionLeft}>
                <View style={styles.themePreviewRow}>
                  {option.preview.map((color, index) => (
                    <View
                      key={`${option.id}-preview-${index}`}
                      style={[styles.themePreviewSwatch, { backgroundColor: color }]}
                    />
                  ))}
                </View>
                <Text style={styles.themeOptionLabel}>{option.label}</Text>
              </View>
              {option.id === themeId ? (
                <Check size={20} color={theme.colors.primary} style={styles.modalIcon} />
              ) : null}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.themePickerCloseButton} onPress={close}>
            <Text style={styles.themePickerCloseText}>{t('settings.cancel')}</Text>
          </TouchableOpacity>
        </GlassSurface>
      </ModalEntrance>
    </SettingsModalFrame>
  );
}
