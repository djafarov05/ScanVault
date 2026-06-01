import type { ToastStatus } from '@/shared/constants/Toast';

export type ErrorToastProps = {
  message: string;
  onDismiss: () => void;
  visible: boolean;
  type?: ToastStatus;
};
