import React from 'react';
import createContextHook from '@nkzw/create-context-hook';

import { GlobalToast as GlobalToastView } from '@/providers/app-provider/components/GlobalToast';
import { useAppProviderValue } from '@/providers/app-provider/hooks/context/useAppProviderValue';
import type { ToastStatus } from '@/shared/constants/Toast';

export const [AppProviderBase, useApp] = createContextHook(useAppProviderValue);

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppProviderBase>
      {children}
      <GlobalToast />
    </AppProviderBase>
  );
}

function GlobalToast() {
  const appContext = useApp();
  const globalToast = (appContext as any).globalToast as {
    message: string;
    type: ToastStatus;
  } | null;
  const hideToast = (appContext as any).hideToast as () => void;

  return <GlobalToastView toast={globalToast} onDismiss={hideToast} />;
}
