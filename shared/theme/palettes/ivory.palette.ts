const base = {
  black: '#16181D',
  white: '#FFFDFC',
} as const;

const slate = {
  975: '#111318',
  950: '#1A1D24',
  900: '#232833',
  800: '#3B4352',
  700: '#5C6678',
  300: '#C9D0DB',
  200: '#E3E8EF',
  100: '#F5F7FA',
} as const;

const violet = {
  600: '#8A6A3E',
  500: '#B08A57',
} as const;

const blue = {
  500: '#5F7CA8',
} as const;

const cyan = {
  400: '#7FA8B8',
} as const;

const gray = {
  500: '#7B8190',
} as const;

const status = {
  success: '#4E8F78',
  warning: '#C18A3A',
  danger: '#C65A5A',
  info: blue[500],
} as const;

const chart = {
  emerald: '#4E8F78',
  indigo: '#6D78B8',
  magenta: '#B676A8',
  cyan: '#6FA7B7',
  orange: '#C98A4A',
  blue: '#5F7CA8',
  amber: '#D1A64B',
  lime: '#7FA06A',
  purple: '#8B78B5',
  coral: '#D07A72',
} as const;

const alpha = {
  black: {
    a48: 'rgba(22,24,29,0.48)',
    a62: 'rgba(22,24,29,0.62)',
  },
  white: {
    a03: 'rgba(255,253,252,0.03)',
    a05: 'rgba(255,253,252,0.05)',
    a07: 'rgba(255,253,252,0.07)',
    a09: 'rgba(255,253,252,0.09)',
    a10: 'rgba(255,253,252,0.10)',
    a12: 'rgba(255,253,252,0.12)',
    a20: 'rgba(255,253,252,0.20)',
    a34: 'rgba(255,253,252,0.34)',
    a44: 'rgba(255,253,252,0.44)',
    a60: 'rgba(255,253,252,0.60)',
    a72: 'rgba(255,253,252,0.72)',
    a82: 'rgba(255,253,252,0.82)',
    a92: 'rgba(255,253,252,0.92)',
  },
  slate200: {
    a72: 'rgba(227,232,239,0.72)',
  },
  slate950: {
    a24: 'rgba(26,29,36,0.24)',
  },
  slate975: {
    a30: 'rgba(17,19,24,0.30)',
    a34: 'rgba(17,19,24,0.34)',
  },
  violet500: {
    a18: 'rgba(176,138,87,0.18)',
    a24: 'rgba(176,138,87,0.24)',
    a30: 'rgba(176,138,87,0.30)',
  },
  red500: {
    a12: 'rgba(198,90,90,0.12)',
    a45: 'rgba(198,90,90,0.45)',
  },
  emerald500: {
    a12: 'rgba(78,143,120,0.12)',
  },
  amber500: {
    a20: 'rgba(193,138,58,0.20)',
  },
  blue500: {
    a35: 'rgba(95,124,168,0.35)',
  },
  cyan400: {
    a25: 'rgba(127,168,184,0.25)',
  },
} as const;

export const porcelainPalette = {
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

export const ivoryPalette = porcelainPalette;
export const lightPalette = ivoryPalette;
