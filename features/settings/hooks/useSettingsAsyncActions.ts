import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';
import { useApp } from '@/providers/app-provider';
import { useAuth } from '@/providers/auth-provider';
import { router } from 'expo-router';
import { APP_MODES } from '@/shared/constants/AppMode';
import { ROUTES } from '@/shared/constants/Routes';
import { TOAST_STATUSES } from '@/shared/constants/Toast';
import { useI18n } from '@/shared/hooks/useI18n';
import { testAIConnection } from '@/shared/utils/AiSupport';
import { startSettingsExport } from '@/features/settings/services/SettingsExportService';
import type { SettingsExportFormat } from '@/features/settings/types/SettingsExport';
import { getSettingsExportErrorMessage } from '@/features/settings/utils/SettingsDisplay';

type UseSettingsAsyncActionsOptions = {
  setShowDeleteConfirm: Dispatch<SetStateAction<boolean>>;
  setShowExportFormatModal: Dispatch<SetStateAction<boolean>>;
};

export function useSettingsAsyncActions({
  setShowDeleteConfirm,
  setShowExportFormatModal,
}: UseSettingsAsyncActionsOptions) {
  const app = useApp();
  const { signOut, deleteAccount, isAuthenticated, user } = useAuth();
  const { t } = useI18n();
  const [localError, setLocalError] = useState<string | null>(null);
  const [, setIsTestingAI] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [exportInProgressFormat, setExportInProgressFormat] = useState<SettingsExportFormat | null>(
    null,
  );

  const showSuccess = useCallback(
    (message: string) => app.showToast(message, TOAST_STATUSES.success),
    [app],
  );

  const handleExportFormatPress = useCallback(
    async (format: SettingsExportFormat) => {
      if (exportInProgressFormat !== null) {
        return;
      }
      setExportInProgressFormat(format);
      const result = await startSettingsExport({ format });
      if (result.ok) {
        setShowExportFormatModal(false);
        showSuccess(t('settings.exportSuccess', { fileName: result.fileName }));
      } else {
        setLocalError(getSettingsExportErrorMessage(t, result.code));
      }
      setExportInProgressFormat(null);
    },
    [exportInProgressFormat, setShowExportFormatModal, showSuccess, t],
  );

  const handleSignOut = useCallback(async () => {
    try {
      // Switch to offline BEFORE clearing the Supabase session.
      // The auth state change fires inside signOut() and sets isAuthenticated=false.
      // If appMode is still 'online' at that moment, the route guard briefly sees
      // online+unauthenticated and redirects to the sign-in screen. Setting offline
      // first prevents that window from opening.
      await app.setAppMode(APP_MODES.offline);
      const result = await signOut();
      if (result.error) {
        setLocalError(result.error.message || t('settings.signOutError'));
        return;
      }
      await app.updateAuthState(false);
      showSuccess(t('settings.signedOut'));
    } catch {
      setLocalError(t('settings.signOutUnexpectedError'));
    }
  }, [app, showSuccess, signOut, t]);

  const handleDeleteAccount = useCallback(async () => {
    if (isDeletingAccount) {
      return;
    }
    try {
      setIsDeletingAccount(true);
      const result = await deleteAccount();
      if (result.error) {
        setLocalError(result.error.message || t('settings.deleteAccountError'));
        return;
      }
      await app.updateAuthState(false);
      await app.clearAllData({ localOnly: true });
      setShowDeleteConfirm(false);
      showSuccess(
        result.status === 'already_deleted'
          ? t('settings.accountAlreadyDeleted')
          : t('settings.accountDeleted'),
      );
      router.replace(ROUTES.signIn);
    } catch {
      setLocalError(t('settings.deleteAccountUnexpectedError'));
    } finally {
      setIsDeletingAccount(false);
    }
  }, [app, deleteAccount, isDeletingAccount, setShowDeleteConfirm, showSuccess, t]);

  const handleTestAiConnection = useCallback(() => {
    void (async () => {
      setIsTestingAI(true);
      try {
        const result = await testAIConnection();
        showSuccess(
          result.success
            ? t('settings.aiTestSuccess', { message: result.message })
            : t('settings.aiTestError', { message: result.message }),
        );
      } catch (error) {
        showSuccess(
          t('settings.aiTestFailed', {
            message: error instanceof Error ? error.message : t('settings.unknownError'),
          }),
        );
      } finally {
        setIsTestingAI(false);
      }
    })();
  }, [showSuccess, t]);

  return {
    exportInProgressFormat,
    handleDeleteAccount,
    handleExportFormatPress,
    handleSignOut,
    handleTestAiConnection,
    isAuthenticated,
    isDeletingAccount,
    isExportInProgress: exportInProgressFormat !== null,
    localError,
    setLocalError,
    user,
  };
}
