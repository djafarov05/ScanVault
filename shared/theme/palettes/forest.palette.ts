const base = {
  black: '#000000',
  white: '#FFFFFF',
} as const;

const green = {
  950: '#022C22',
  900: '#064E3B',
  800: '#065F46',
  700: '#047857',
  600: '#059669',
  500: '#10B981',
  400: '#34D399',
  300: '#6EE7B7',
  200: '#A7F3D0',
  100: '#D1FAE5',
} as const;

const gray = {
  100: '#F3F4F6',
  400: '#9CA3AF',
  500: '#6B7280',
  700: '#374151',
  900: '#111827',
} as const;

const status = {
  success: green[500],
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
} as const;

const chart = {
  emerald: '#10B981',
  indigo: '#5E60CE',
  magenta: '#E879F9',
  cyan: '#06B6D4',
  orange: '#F97316',
  blue: '#0EA5E9',
  amber: '#FACC15',
  lime: '#22C55E',
  purple: '#8B5CF6',
  coral: '#FB7185',
} as const;

const alpha = {
  black: {
    a32: 'rgba(0,0,0,0.32)',
    a34: 'rgba(0,0,0,0.34)',
    a45: 'rgba(0,0,0,0.45)',
    a68: 'rgba(0,0,0,0.68)',
  },
  white: {
    a04: 'rgba(255,255,255,0.04)',
    a06: 'rgba(255,255,255,0.06)',
    a08: 'rgba(255,255,255,0.08)',
    a10: 'rgba(255,255,255,0.10)',
    a14: 'rgba(255,255,255,0.14)',
    a20: 'rgba(255,255,255,0.2)',
    a60: 'rgba(255,255,255,0.6)',
  },
  green100: {
    a72: 'rgba(209,250,229,0.72)',
  },
  green500: {
    a10: 'rgba(16,185,129,0.1)',
    a20: 'rgba(16,185,129,0.2)',
    a30: 'rgba(16,185,129,0.3)',
    a40: 'rgba(16,185,129,0.4)',
  },
  green800: {
    a60: 'rgba(6,95,70,0.6)',
  },
  red500: {
    a12: 'rgba(239,68,68,0.12)',
    a45: 'rgba(239,68,68,0.45)',
  },
  amber500: {
    a20: 'rgba(245,158,11,0.2)',
  },
  gray900: {
    a12: 'rgba(17,24,39,0.12)',
  },
} as const;

export const forestPalette = {
  base,
  green,
  gray,
  status,
  chart,
  alpha,
} as const;
