const base = {
  black: '#050816',
  white: '#FFFFFF',
} as const;

const slate = {
  975: '#020617',
  950: '#0F172A',
  900: '#111827',
  800: '#1F2937',
  700: '#334155',
  300: '#CBD5E1',
  200: '#E2E8F0',
  100: '#F1F5F9',
} as const;

const violet = {
  600: '#7C3AED',
  500: '#8B5CF6',
} as const;

const blue = {
  500: '#3B82F6',
} as const;

const cyan = {
  400: '#22D3EE',
} as const;

const gray = {
  500: '#6B7280',
} as const;

const status = {
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: blue[500],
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
    a48: 'rgba(0,0,0,0.48)',
    a62: 'rgba(0,0,0,0.62)',
  },
  white: {
    a03: 'rgba(255,255,255,0.03)',
    a05: 'rgba(255,255,255,0.05)',
    a07: 'rgba(255,255,255,0.07)',
    a09: 'rgba(255,255,255,0.09)',
    a10: 'rgba(255,255,255,0.1)',
    a12: 'rgba(255,255,255,0.12)',
    a20: 'rgba(255,255,255,0.2)',
    a60: 'rgba(255,255,255,0.6)',
  },
  slate200: {
    a72: 'rgba(226,232,240,0.72)',
  },
  slate950: {
    a24: 'rgba(15,23,42,0.24)',
  },
  slate975: {
    a30: 'rgba(2,6,23,0.3)',
    a34: 'rgba(2,6,23,0.34)',
  },
  violet500: {
    a18: 'rgba(139,92,246,0.18)',
    a24: 'rgba(139,92,246,0.24)',
    a30: 'rgba(139,92,246,0.3)',
  },
  red500: {
    a12: 'rgba(239,68,68,0.12)',
    a45: 'rgba(239,68,68,0.45)',
  },
  emerald500: {
    a12: 'rgba(16,185,129,0.12)',
  },
  amber500: {
    a20: 'rgba(245,158,11,0.2)',
  },
  blue500: {
    a35: 'rgba(59,130,246,0.35)',
  },
  cyan400: {
    a25: 'rgba(34,211,238,0.25)',
  },
} as const;

export const midnightPalette = {
  base,
  slate,
  violet,
  blue,
  cyan,
  gray,
  status,
  chart,
  alpha,
} as const;
