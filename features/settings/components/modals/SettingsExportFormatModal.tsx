import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { ModalEntrance } from '@/shared/components/ModalEntrance';
import { SettingsModalFrame } from '@/features/settings/components/modals/SettingsModalFrame';
import type {
  SettingsModalProps,
  SettingsViewProps,
} from '@/features/settings/components/layout/SettingsView.types';
import type { SettingsExportFormat } from '@/features/settings/types/SettingsExport';

type SettingsExportFormatModalProps = SettingsModalProps &
  Pick<
    SettingsViewProps,
    | 'exportInProgressFormat'
    | 'handleExportFormatPress'
    | 'isExportInProgress'
    | 'setShowExportFormatModal'
    | 'showExportFormatModal'
  >;

export function SettingsExportFormatModal({
  exportInProgressFormat,
  handleExportFormatPress,
  insets,
  isExportInProgress,
  setShowExportFormatModal,
  showExportFormatModal,
  styles,
  t,
  theme,
}: SettingsExportFormatModalProps) {
  if (!showExportFormatModal) {
    return null;
  }

  const close = () => setShowExportFormatModal(false);
  const renderFormatButton = (format: SettingsExportFormat, labelKey: string) => (
    <TouchableOpacity
      style={[styles.exportFormatButton, isExportInProgress && styles.exportFormatButtonDisabled]}
      onPress={() => {
        void handleExportFormatPress(format);
      }}
      disabled={isExportInProgress}
    >
      <View style={styles.exportFormatButtonContent}>
        {exportInProgressFormat === format ? (
          <ActivityIndicator
            size="small"
            color={theme.colors.textPrimary}
            style={styles.exportFormatButtonSpinner}
          />
        ) : null}
        <Text style={styles.exportFormatButtonText}>
          {exportInProgressFormat === format ? t('settings.exporting') : t(labelKey)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SettingsModalFrame
      visible={showExportFormatModal}
      styles={styles}
      insets={insets}
      blurStyle={styles.exportFormatBlur}
      overlayStyle={styles.exportFormatOverlay}
      onBackdropPress={close}
      onRequestClose={close}
      backdropDisabled={isExportInProgress}
    >
      <ModalEntrance>
        <GlassSurface style={styles.exportFormatContent}>
          <Text style={styles.exportFormatTitle}>{t('settings.exportDataCsvJson')}</Text>
          <View style={styles.exportFormatActions}>
            {renderFormatButton('csv', 'settings.exportAsCsv')}
            {renderFormatButton('json', 'settings.exportAsJson')}
          </View>
          <TouchableOpacity
            style={styles.exportFormatCloseButton}
            onPress={close}
            disabled={isExportInProgress}
          >
            <Text style={styles.exportFormatCloseText}>{t('settings.cancel')}</Text>
          </TouchableOpacity>
        </GlassSurface>
      </ModalEntrance>
    </SettingsModalFrame>
  );
}
