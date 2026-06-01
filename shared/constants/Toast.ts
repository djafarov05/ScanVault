export const TOAST_STATUSES = {
  error: 'error',
  success: 'success',
} as const;

export type ToastStatus = (typeof TOAST_STATUSES)[keyof typeof TOAST_STATUSES];
