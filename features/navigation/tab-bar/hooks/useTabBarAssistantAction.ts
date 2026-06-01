import React from 'react';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';
import { triggerQrManagerAssistantAction } from '@/features/qr-codes/utils/manager/QrCodeManagerAssistantAction';
import { MIN_ASSISTANT_LOADING_MS } from '../utils/tabBarConfig';

type PendingImport = {
  id: string;
};

export function useTabBarAssistantAction({
  appMode,
  pendingOcrCodeImports,
  showToast,
  t,
}: {
  appMode: AppMode;
  pendingOcrCodeImports: PendingImport[];
  showToast: (message: string, status: ToastStatus) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const [activeAssistantActions, setActiveAssistantActions] = React.useState(0);
  const isOnlineMode = appMode === APP_MODES.online;
  const pendingAssistantImportCount = React.useMemo(() => {
    return pendingOcrCodeImports.length;
  }, [pendingOcrCodeImports]);
  const shouldShowAssistantLoader = activeAssistantActions > 0 || pendingAssistantImportCount > 0;

  const triggerCenterAction = React.useCallback(async () => {
    if (!isOnlineMode) {
      showToast(t('qrManager.offlineFeatureError'), TOAST_STATUSES.error);
      return;
    }

    const startedAt = Date.now();
    setActiveAssistantActions((currentCount) => currentCount + 1);
    try {
      await triggerQrManagerAssistantAction();
    } finally {
      const elapsedMs = Date.now() - startedAt;
      const remainingMs = Math.max(0, MIN_ASSISTANT_LOADING_MS - elapsedMs);
      if (remainingMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingMs));
      }
      setActiveAssistantActions((currentCount) => Math.max(0, currentCount - 1));
    }
  }, [isOnlineMode, showToast, t]);

  return {
    isOnlineMode,
    shouldShowAssistantLoader,
    triggerCenterAction,
  };
}
