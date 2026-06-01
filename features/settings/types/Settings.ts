import type { ComponentType } from 'react';
import type { SupportedLanguage } from '@/shared/constants/App';
import type { AppMode } from '@/shared/constants/AppMode';
import type { AppThemeId } from '@/shared/theme/types';

export type Language = SupportedLanguage;

export interface LanguagePickerProps {
  languages: Language[];
  selectedLanguage: Language;
  onSelectLanguage: (language: Language) => void;
  visible?: boolean;
  onClose?: () => void;
}

export type SettingItem = {
  id: string;
  icon: ComponentType<any>;
  title: string;
  subtitle: string;
  rightMeta?: string;
  onPress: () => void;
  disabled?: boolean;
  showChevron: boolean;
  destructive?: boolean;
  toggle?: boolean;
  toggleValue?: boolean;
};

export type SettingsGroup = {
  id: 'preferences' | 'account' | 'app-mode' | 'data-management' | 'support';
  title: string;
  items: SettingItem[];
};

export type SettingsThemeOption = {
  id: AppThemeId;
  label: string;
  preview: readonly [string, string, string];
};

export type SettingsTranslate = (key: string, options?: Record<string, unknown>) => string;

export type SettingsItemsOptions = {
  aiCategorizationEnabled: boolean;
  appMode: AppMode;
  getLanguageName: (language: Language) => string;
  getThemeName: (themeId: AppThemeId) => string;
  handleChangePassword: () => void;
  handleClearData: () => void;
  handleDeleteAccountPress: () => void;
  handleSetAppMode: (mode: AppMode) => void;
  handleSignIn: () => void;
  handleSignOut: () => void;
  handleTestAiConnection: () => void;
  handleToggleAiCategorization: () => void;
  handleToggleSwipeDeleteConfirmation: () => void;
  handleToggleSwipeInteractions: () => void;
  isAuthenticated: boolean;
  isNetworkAvailable: boolean;
  language: Language;
  openExportFormatModal: () => void;
  openInteractionSettingsModal: () => void;
  openLanguagePicker: () => void;
  openThemePicker: () => void;
  showPrivacyMessage: () => void;
  showSupportMessage: () => void;
  swipeDeleteConfirmationEnabled: boolean;
  swipeInteractionsEnabled: boolean;
  t: SettingsTranslate;
  themeId: AppThemeId;
};
