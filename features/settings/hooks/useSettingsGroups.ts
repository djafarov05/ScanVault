import { useMemo } from 'react';
import {
  ArrowLeftRight,
  Download,
  Globe,
  HelpCircle,
  Key,
  LogIn,
  LogOut,
  Shield,
  Trash2,
  UserX,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import { APP_MODES } from '@/shared/constants/AppMode';
import type { SettingsGroup, SettingsItemsOptions } from '@/features/settings/types/Settings';

type GroupOptions = Pick<
  SettingsItemsOptions,
  | 'appMode'
  | 'getLanguageName'
  | 'handleChangePassword'
  | 'handleClearData'
  | 'handleDeleteAccountPress'
  | 'handleSetAppMode'
  | 'handleSignIn'
  | 'handleSignOut'
  | 'isAuthenticated'
  | 'isNetworkAvailable'
  | 'language'
  | 'openExportFormatModal'
  | 'openInteractionSettingsModal'
  | 'openLanguagePicker'
  | 'showPrivacyMessage'
  | 'showSupportMessage'
  | 't'
>;

export function useSettingsGroups(options: GroupOptions) {
  const {
    appMode,
    getLanguageName,
    handleChangePassword,
    handleClearData,
    handleDeleteAccountPress,
    handleSetAppMode,
    handleSignIn,
    handleSignOut,
    isAuthenticated,
    isNetworkAvailable,
    language,
    openExportFormatModal,
    openInteractionSettingsModal,
    openLanguagePicker,
    showPrivacyMessage,
    showSupportMessage,
    t,
  } = options;

  return useMemo<SettingsGroup[]>(
    () => [
      {
        id: 'preferences',
        title: t('settings.preferences'),
        items: [
          {
            id: 'language',
            icon: Globe,
            title: t('settings.language'),
            subtitle: getLanguageName(language),
            onPress: openLanguagePicker,
            showChevron: true,
          },
          {
            id: 'interaction-settings-modal',
            icon: ArrowLeftRight,
            title: t('settings.interactionSettings'),
            subtitle: t('settings.interactionSettingsSubtitle'),
            onPress: openInteractionSettingsModal,
            showChevron: true,
          },
        ],
      },
      {
        id: 'account',
        title: t('settings.account'),
        items: isAuthenticated
          ? [
              {
                id: 'change-password',
                icon: Key,
                title: t('settings.changePassword'),
                subtitle: t('settings.changePasswordSubtitle'),
                onPress: handleChangePassword,
                showChevron: true,
              },
              {
                id: 'sign-out',
                icon: LogOut,
                title: t('settings.signOut'),
                subtitle: t('settings.signOutSubtitle'),
                onPress: handleSignOut,
                showChevron: true,
                destructive: true,
              },
              {
                id: 'delete-account',
                icon: UserX,
                title: t('settings.deleteAccount'),
                subtitle: t('settings.deleteAccountSubtitle'),
                onPress: handleDeleteAccountPress,
                showChevron: true,
                destructive: true,
              },
            ]
          : [
              {
                id: 'sign-in',
                icon: LogIn,
                title: t('settings.signIn'),
                subtitle: t('settings.signInSubtitle'),
                onPress: handleSignIn,
                showChevron: true,
              },
            ],
      },
      {
        id: 'app-mode',
        title: t('settings.appMode'),
        items: [
          {
            id: 'mode-online',
            icon: Wifi,
            title: t('settings.onlineMode'),
            subtitle: isNetworkAvailable
              ? t('settings.onlineModeDescription')
              : t('settings.onlineModeUnavailableOffline'),
            onPress: () => handleSetAppMode(APP_MODES.online),
            disabled: !isNetworkAvailable,
            showChevron: false,
            toggle: true,
            toggleValue: appMode === APP_MODES.online,
          },
          {
            id: 'mode-offline',
            icon: WifiOff,
            title: t('settings.offlineMode'),
            subtitle: t('settings.offlineModeDescription'),
            onPress: () => handleSetAppMode(APP_MODES.offline),
            showChevron: false,
            toggle: true,
            toggleValue: appMode === APP_MODES.offline,
          },
        ],
      },
      {
        id: 'data-management',
        title: t('settings.dataManagement'),
        items: [
          {
            id: 'export-data',
            icon: Download,
            title: t('settings.exportDataCsvJson'),
            subtitle: '',
            onPress: openExportFormatModal,
            showChevron: true,
          },
          {
            id: 'clear-data',
            icon: Trash2,
            title: t('settings.clearAllData'),
            subtitle: t('settings.clearAllDataSubtitle'),
            onPress: handleClearData,
            showChevron: true,
            destructive: true,
          },
        ],
      },
      {
        id: 'support',
        title: t('settings.support'),
        items: [
          {
            id: 'privacy-policy',
            icon: Shield,
            title: t('settings.privacyPolicy'),
            subtitle: t('settings.privacyPolicySubtitle'),
            onPress: showPrivacyMessage,
            showChevron: true,
          },
          {
            id: 'help-support',
            icon: HelpCircle,
            title: t('settings.helpSupport'),
            subtitle: t('settings.helpSupportSubtitle'),
            onPress: showSupportMessage,
            showChevron: true,
          },
        ],
      },
    ],
    [
      appMode,
      getLanguageName,
      handleChangePassword,
      handleClearData,
      handleDeleteAccountPress,
      handleSetAppMode,
      handleSignIn,
      handleSignOut,
      isAuthenticated,
      isNetworkAvailable,
      language,
      openExportFormatModal,
      openInteractionSettingsModal,
      openLanguagePicker,
      showPrivacyMessage,
      showSupportMessage,
      t,
    ],
  );
}
