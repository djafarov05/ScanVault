const base = {
  black: '#050505',
  white: '#FFF8E6',
} as const;

const slate = {
  975: '#050505',
  950: '#0A0A0A',
  900: '#111111',
  800: '#1A1A1A',
  700: '#2A2A2A',
  300: '#B3B3B3',
  200: '#D7D7D7',
  100: '#F5F5F5',
} as const;

const gold = {
  600: '#B8860B',
  500: '#EFD395',
  400: '#FFF0C2',
} as const;

const blue = {
  500: '#809BC4',
} as const;

const cyan = {
  400: '#86C1CC',
} as const;

const gray = {
  500: '#8D8D8D',
} as const;

const status = {
  success: '#E4C37A',
  warning: '#D89435',
  danger: '#D97F7F',
  info: blue[500],
} as const;

const chart = {
  emerald: '#E4C37A',
  indigo: '#8A95CF',
  magenta: '#C18AB5',
  cyan: '#86C1CC',
  orange: '#D9B45E',
  blue: '#809BC4',
  amber: '#EFD395',
  lime: '#D7B16A',
  purple: '#A792D9',
  coral: '#D49B9B',
} as const;

const alpha = {
  black: {
    a48: 'rgba(5,5,5,0.48)',
    a62: 'rgba(5,5,5,0.62)',
  },
  white: {
    a03: 'rgba(255,248,230,0.03)',
    a05: 'rgba(255,248,230,0.05)',
    a07: 'rgba(255,248,230,0.07)',
    a09: 'rgba(255,248,230,0.09)',
    a10: 'rgba(255,248,230,0.10)',
    a12: 'rgba(255,248,230,0.12)',
    a20: 'rgba(255,248,230,0.20)',
    a60: 'rgba(255,248,230,0.60)',
  },
  slate950: {
    a24: 'rgba(10,10,10,0.24)',
  },
  slate975: {
    a30: 'rgba(5,5,5,0.30)',
    a34: 'rgba(5,5,5,0.34)',
  },
  gold500: {
    a18: 'rgba(239,211,149,0.18)',
    a24: 'rgba(239,211,149,0.24)',
    a30: 'rgba(239,211,149,0.30)',
    a40: 'rgba(239,211,149,0.40)',
  },
  red500: {
    a12: 'rgba(217,127,127,0.12)',
    a45: 'rgba(217,127,127,0.45)',
  },
  green500: {
    a12: 'rgba(228,195,122,0.12)',
  },
  amber500: {
    a20: 'rgba(216,148,53,0.20)',
  },
  blue500: {
    a35: 'rgba(128,155,196,0.35)',
  },
  cyan400: {
    a25: 'rgba(134,193,204,0.25)',
  },
} as const;

export const gradient = {
  brand: 'linear-gradient(135deg, #FFF0C2 0%, #EFD395 45%, #B8860B 100%)',
  brandSoft: 'linear-gradient(145deg, #FFF8E6 0%, #EFD395 55%, #B8860B 100%)',
  surface: 'linear-gradient(155deg, #4A3A16 0%, #171717 42%, #050505 100%)',
} as const;

export const blackGoldPalette = {
  base,
  slate,
  gold,
  blue,
  cyan,
  gray,
  status,
  chart,
  alpha,
  gradient,
} as const;
