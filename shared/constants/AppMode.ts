export const APP_MODES = {
  offline: 'offline',
  online: 'online',
} as const;

export type AppMode = (typeof APP_MODES)[keyof typeof APP_MODES];

const APP_MODE_VALUES = new Set<AppMode>(Object.values(APP_MODES));

export const isAppMode = (value: unknown): value is AppMode =>
  typeof value === 'string' && APP_MODE_VALUES.has(value as AppMode);
