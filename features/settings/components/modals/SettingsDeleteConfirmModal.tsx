import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AlertTriangle, Check, X } from 'lucide-react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { SettingsModalFrame } from '@/features/settings/components/modals/SettingsModalFrame';
import type {
  SettingsModalProps,
  SettingsViewProps,
} from '@/features/settings/components/layout/SettingsView.types';

type SettingsDeleteConfirmModalProps = SettingsModalProps &
  Pick<
    SettingsViewProps,
    'handleDeleteAccount' | 'isDeletingAccount' | 'setShowDeleteConfirm' | 'showDeleteConfirm'
  >;

export function SettingsDeleteConfirmModal({
  handleDeleteAccount,
  insets,
  isDeletingAccount,
  setShowDeleteConfirm,
  showDeleteConfirm,
  styles,
  t,
  theme,
}: SettingsDeleteConfirmModalProps) {
  if (!showDeleteConfirm) {
    return null;
  }

  const close = () => setShowDeleteConfirm(false);

  return (
    <SettingsModalFrame
      visible={showDeleteConfirm}
      styles={styles}
      insets={insets}
      blurStyle={styles.deleteConfirmBlur}
      overlayStyle={styles.deleteConfirmOverlay}
      onBackdropPress={close}
      onRequestClose={close}
      backdropDisabled={isDeletingAccount}
    >
      <ModalEntrance>
        <GlassSurface style={styles.deleteConfirmContent}>
          <AlertTriangle size={48} color={theme.colors.danger} style={styles.modalIcon} />
          <Text style={styles.deleteConfirmTitle}>{t('settings.deleteAccountConfirm')}</Text>
          <Text style={styles.deleteConfirmText}>{t('settings.deleteAccountWarning')}</Text>
          <View style={styles.deleteConfirmButtons}>
            <TouchableOpacity style={styles.deleteConfirmCancelButton} onPress={close}>
              <X size={24} color={theme.colors.textPrimary} style={styles.modalIcon} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteConfirmDeleteButton}
              onPress={() => {
                void handleDeleteAccount();
              }}
            >
              <Check size={24} color={theme.colors.textPrimary} style={styles.modalIcon} />
            </TouchableOpacity>
          </View>
        </GlassSurface>
      </ModalEntrance>
    </SettingsModalFrame>
  );
}
