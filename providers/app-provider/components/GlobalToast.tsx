import React from 'react';

import { ErrorToast } from '@/shared/components/ErrorToast';
import { TOAST_STATUSES, type ToastStatus } from '@/shared/constants/Toast';

type GlobalToastProps = {
  toast: {
    message: string;
    type: ToastStatus;
  } | null;
  onDismiss: () => void;
};

export function GlobalToast({ toast, onDismiss }: GlobalToastProps) {
  return (
    <ErrorToast
      message={toast?.message ?? ''}
      visible={!!toast}
      onDismiss={onDismiss}
      type={toast?.type ?? TOAST_STATUSES.error}
    />
  );
}
