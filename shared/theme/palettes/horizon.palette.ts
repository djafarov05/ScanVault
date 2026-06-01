const base = {
  black: '#19171D',
  white: '#F3F8FA',
} as const;

const slate = {
  975: '#19171D',
  950: '#2A2C31',
  900: '#545355',
  800: '#6C7780',
  700: '#8D9CA6',
  300: '#C9D6DD',
  200: '#DEE8ED',
  100: '#F7FBFC',
} as const;

const violet = {
  600: '#2F6581',
  500: '#498AA8',
} as const;

const blue = {
  500: '#5E97B3',
} as const;

const cyan = {
  400: '#ABBDC6',
} as const;

const gray = {
  500: '#7D8288',
} as const;

const status = {
  success: '#498AA8',
  warning: '#5E97B3',
  danger: '#C86464',
  info: blue[500],
} as const;

const chart = {
  emerald: '#2F6581',
  indigo: '#4A79A3',
  magenta: '#8A7EB8',
  cyan: '#59A9C3',
  orange: '#6C8FB2',
  blue: '#498AA8',
  amber: '#9BAFC3',
  lime: '#6B96B3',
  purple: '#7A8CC4',
  coral: '#A984A6',
} as const;

const alpha = {
  black: {
    a48: 'rgba(25,23,29,0.48)',
    a62: 'rgba(25,23,29,0.62)',
  },
  white: {
    a03: 'rgba(243,248,250,0.03)',
    a05: 'rgba(243,248,250,0.05)',
    a07: 'rgba(243,248,250,0.07)',
    a09: 'rgba(243,248,250,0.09)',
    a10: 'rgba(243,248,250,0.10)',
    a12: 'rgba(243,248,250,0.12)',
    a20: 'rgba(243,248,250,0.20)',
    a34: 'rgba(243,248,250,0.34)',
    a44: 'rgba(243,248,250,0.44)',
    a60: 'rgba(243,248,250,0.60)',
    a72: 'rgba(243,248,250,0.72)',
    a82: 'rgba(243,248,250,0.82)',
    a92: 'rgba(243,248,250,0.92)',
  },
  slate200: {
    a72: 'rgba(222,232,237,0.72)',
  },
  slate950: {
    a24: 'rgba(42,44,49,0.24)',
  },
  slate975: {
    a30: 'rgba(25,23,29,0.30)',
    a34: 'rgba(25,23,29,0.34)',
  },
  violet500: {
    a18: 'rgba(73,138,168,0.18)',
    a24: 'rgba(73,138,168,0.24)',
    a30: 'rgba(73,138,168,0.30)',
  },
  red500: {
    a12: 'rgba(200,100,100,0.12)',
    a45: 'rgba(200,100,100,0.45)',
  },
  emerald500: {
    a12: 'rgba(73,138,168,0.16)',
  },
  amber500: {
    a20: 'rgba(94,151,179,0.22)',
  },
  blue500: {
    a35: 'rgba(94,151,179,0.35)',
  },
  cyan400: {
    a25: 'rgba(171,189,198,0.25)',
  },
} as const;

export const gradient = {
  brand: 'linear-gradient(135deg, #498AA8 0%, #2F6581 100%)',
  brandSoft: 'linear-gradient(135deg, #F3F8FA 0%, #498AA8 100%)',
  surface: 'linear-gradient(180deg, #F3F8FA 0%, #ABBDC6 100%)',
} as const;

export const horizonPalette = {
  base,
  slate,
  violet,
  blue,
  cyan,
  gray,
  status,
  chart,
  alpha,
  gradient,
} as const;
