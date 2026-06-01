import { useCallback, useMemo } from 'react';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/providers/app-provider';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useI18n } from '@/shared/hooks/useI18n';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import { ROUTES } from '@/shared/constants/Routes';
import { TOAST_STATUSES } from '@/shared/constants/Toast';
import type { Language } from '@/features/settings/types/Settings';
import {
  createSettingsThemeOptions,
  getSettingsLanguageName,
  getSettingsThemeName,
} from '@/features/settings/utils/SettingsDisplay';
import { useSettingsAsyncActions } from '@/features/settings/hooks/useSettingsAsyncActions';
import { useSettingsGroups } from '@/features/settings/hooks/useSettingsGroups';
import { useSettingsInteractionItems } from '@/features/settings/hooks/useSettingsInteractionItems';
import { useSettingsModalState } from '@/features/settings/hooks/useSettingsModalState';

export function useSettingsController() {
  const app = useApp();
  const { t } = useI18n();
  const { theme, themeId, setTheme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const modalState = useSettingsModalState();
  const asyncActions = useSettingsAsyncActions({
    setShowDeleteConfirm: modalState.setShowDeleteConfirm,
    setShowExportFormatModal: modalState.setShowExportFormatModal,
  });

  const signedInEmail =
    typeof asyncActions.user?.email === 'string' ? asyncActions.user.email.trim() : '';
  const getThemeName = useCallback((id: typeof themeId) => getSettingsThemeName(t, id), [t]);
  const getLanguageName = useCallback(
    (selectedLanguage: Language) => getSettingsLanguageName(t, selectedLanguage),
    [t],
  );
  const themeOptions = useMemo(() => createSettingsThemeOptions(t), [t]);
  const showSuccess = useCallback(
    (message: string) => app.showToast(message, TOAST_STATUSES.success),
    [app],
  );

  const handleCopySignedInEmail = useCallback(async () => {
    if (!signedInEmail) return;
    try {
      await Clipboard.setStringAsync(signedInEmail);
      showSuccess(t('settings.emailCopied'));
    } catch {
      asyncActions.setLocalError(t('settings.emailCopyFailed'));
    }
  }, [asyncActions, showSuccess, signedInEmail, t]);

  const handleSetAppMode = useCallback(
    (targetMode: AppMode) => {
      const TOGGLED_MODE = {
        [APP_MODES.online]: APP_MODES.offline,
        [APP_MODES.offline]: APP_MODES.online,
      } as const;
      const nextMode = targetMode === app.appMode ? TOGGLED_MODE[targetMode] : targetMode;
      if (nextMode === APP_MODES.online) {
        if (!app.isNetworkAvailable) {
          app.showToast(t('settings.onlineModeUnavailableOffline'), TOAST_STATUSES.error);
          return;
        }
        if (!asyncActions.isAuthenticated) {
          router.push(ROUTES.signIn);
          return;
        }
        app.setAppMode(nextMode);
        showSuccess(t('settings.onlineModeDescription'));
        return;
      }
      app.setAppMode(nextMode);
      showSuccess(t('settings.switchedToOffline'));
    },
    [app, asyncActions.isAuthenticated, showSuccess, t],
  );

  const handleSelectTheme = useCallback(
    (nextThemeId: typeof themeId) => {
      if (nextThemeId !== themeId) {
        setTheme(nextThemeId);
        showSuccess(t('settings.themeChanged', { themeName: getThemeName(nextThemeId) }));
      }
      modalState.setShowThemePicker(false);
    },
    [getThemeName, modalState, setTheme, showSuccess, t, themeId],
  );

  const handleSelectLanguage = useCallback(
    (newLanguage: Language) => {
      app.setLanguage(newLanguage);
      showSuccess(t('settings.languageChanged', { languageName: t(newLanguage.nameKey) }));
    },
    [app, showSuccess, t],
  );

  const toggleWithMessage = useCallback(
    (
      setValue: (value: boolean) => void,
      currentValue: boolean,
      enabledKey: string,
      disabledKey: string,
    ) => {
      setValue(!currentValue);
      showSuccess(t(currentValue ? disabledKey : enabledKey));
    },
    [showSuccess, t],
  );

  const settingsOptions = {
    aiCategorizationEnabled: app.aiCategorizationEnabled,
    appMode: app.appMode,
    getLanguageName,
    getThemeName,
    handleChangePassword: () => router.push(ROUTES.changePassword),
    handleClearData: () => {
      app.clearAllData();
      showSuccess(t('settings.dataCleared'));
    },
    handleDeleteAccountPress: () => {
      if (!asyncActions.isDeletingAccount) modalState.setShowDeleteConfirm(true);
    },
    handleSetAppMode,
    handleSignIn: () => router.push(ROUTES.signIn),
    handleSignOut: asyncActions.handleSignOut,
    handleTestAiConnection: asyncActions.handleTestAiConnection,
    handleToggleAiCategorization: () =>
      toggleWithMessage(
        app.setAiCategorizationEnabled,
        app.aiCategorizationEnabled,
        'settings.aiCategorizationEnabledMessage',
        'settings.aiCategorizationDisabledMessage',
      ),
    handleToggleSwipeDeleteConfirmation: () =>
      toggleWithMessage(
        app.setSwipeDeleteConfirmationEnabled,
        app.swipeDeleteConfirmationEnabled,
        'settings.deleteConfirmationPromptEnabledMessage',
        'settings.deleteConfirmationPromptDisabledMessage',
      ),
    handleToggleSwipeInteractions: () =>
      toggleWithMessage(
        app.setSwipeInteractionsEnabled,
        app.swipeInteractionsEnabled,
        'settings.swipeInteractionsEnabledMessage',
        'settings.swipeInteractionsDisabledMessage',
      ),
    isAuthenticated: asyncActions.isAuthenticated,
    isNetworkAvailable: app.isNetworkAvailable,
    language: app.language,
    openExportFormatModal: () => modalState.setShowExportFormatModal(true),
    openInteractionSettingsModal: () => modalState.setShowInteractionSettingsModal(true),
    openLanguagePicker: () => modalState.setShowLanguagePicker(true),
    openThemePicker: () => {
      modalState.setShowInteractionSettingsModal(false);
      modalState.setShowThemePicker(true);
    },
    showPrivacyMessage: () => showSuccess(t('settings.privacyMessage')),
    showSupportMessage: () => showSuccess(t('settings.supportMessage')),
    swipeDeleteConfirmationEnabled: app.swipeDeleteConfirmationEnabled,
    swipeInteractionsEnabled: app.swipeInteractionsEnabled,
    t,
    themeId,
  };

  const settingsGroups = useSettingsGroups(settingsOptions);
  const interactionSettingsItems = useSettingsInteractionItems(settingsOptions);

  const dismissError = useCallback(() => {
    asyncActions.setLocalError(null);
    app.clearError();
  }, [app, asyncActions]);

  return {
    ...app,
    ...modalState,
    settingsGroups,
    interactionSettingsItems,
    ...asyncActions,
    dismissError,
    handleCopySignedInEmail,
    handleSelectLanguage,
    handleSelectTheme,
    insets,
    signedInEmail,
    t,
    theme,
    themeId,
    themeOptions,
  };
}
