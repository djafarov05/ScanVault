import React, { useMemo } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ErrorToast } from '@/shared/components/ErrorToast';
import { ShimmerTitleText } from '@/shared/components/ShimmerTitleText';
import { LanguagePicker } from '@/features/settings/components/pickers/SettingsLanguagePicker';
import { SettingsDeleteConfirmModal } from '@/features/settings/components/modals/SettingsDeleteConfirmModal';
import { SettingsExportFormatModal } from '@/features/settings/components/modals/SettingsExportFormatModal';
import { SettingsGroupsList } from '@/features/settings/components/layout/SettingsGroupsList';
import { SettingsInteractionSettingsModal } from '@/features/settings/components/modals/SettingsInteractionSettingsModal';
import { SettingsThemePickerModal } from '@/features/settings/components/modals/SettingsThemePickerModal';
import type { SettingsViewProps } from '@/features/settings/components/layout/SettingsView.types';
import { createSettingsChoiceModalStyles } from '@/features/settings/components/modals/SettingsChoiceModals.styles';
import { createSettingsDataModalStyles } from '@/features/settings/components/modals/SettingsDataModals.styles';
import { createSettingsViewStyles } from '@/features/settings/components/layout/SettingsView.styles';

export function SettingsView(props: SettingsViewProps) {
  const {
    dismissError,
    error,
    handleSelectLanguage,
    insets,
    language,
    languages,
    localError,
    setShowLanguagePicker,
    showLanguagePicker,
    t,
    theme,
  } = props;
  const styles = useMemo(
    () => ({
      ...createSettingsViewStyles(theme),
      ...createSettingsChoiceModalStyles(theme),
      ...createSettingsDataModalStyles(theme),
    }),
    [theme],
  );
  const presentationProps = { ...props, styles };

  return (
    <LinearGradient colors={theme.gradients.screenBackgroundSubtle} style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <ShimmerTitleText
              text={t('settings.title')}
              style={styles.title}
              baseColor={theme.colors.textPrimary}
              highlightColor={theme.colors.primary}
            />
          </View>
        </View>

        <SettingsGroupsList {...presentationProps} />

        {showLanguagePicker ? (
          <LanguagePicker
            languages={languages}
            selectedLanguage={language}
            visible={showLanguagePicker}
            onSelectLanguage={handleSelectLanguage}
            onClose={() => setShowLanguagePicker(false)}
          />
        ) : null}

        <SettingsInteractionSettingsModal {...presentationProps} />
        <SettingsThemePickerModal {...presentationProps} />
        <SettingsExportFormatModal {...presentationProps} />
        <SettingsDeleteConfirmModal {...presentationProps} />

        <ErrorToast
          message={localError || error || ''}
          visible={!!(localError || error)}
          onDismiss={dismissError}
        />
      </View>
    </LinearGradient>
  );
}
