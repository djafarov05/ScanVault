const base = {
  black: '#08090C',
  white: '#EFE3CD',
} as const;

const slate = {
  975: '#08090C',
  950: '#0F0C10',
  900: '#171219',
  800: '#241B24',
  700: '#372833',
  300: '#D4C6B0',
  200: '#E8DCC8',
  100: '#F8F1E5',
} as const;

const burgundy = {
  600: '#5A1216',
  500: '#8B1E21',
  400: '#A62C30',
} as const;

const blue = {
  500: '#A57E5A',
} as const;

const cyan = {
  400: '#B19174',
} as const;

const gray = {
  500: '#A59683',
} as const;

const status = {
  success: '#7E9A84',
  warning: '#C7A06B',
  danger: '#962E33',
  info: blue[500],
} as const;

const chart = {
  emerald: '#7E9A84',
  indigo: '#886A58',
  magenta: '#8B1E21',
  cyan: '#B19174',
  orange: '#C7A06B',
  blue: '#A57E5A',
  amber: '#D9BE8E',
  lime: '#8A9A6F',
  purple: '#6D525E',
  coral: '#B5745F',
} as const;

const alpha = {
  black: {
    a48: 'rgba(8,9,12,0.48)',
    a62: 'rgba(8,9,12,0.62)',
  },
  white: {
    a03: 'rgba(239,227,205,0.03)',
    a05: 'rgba(239,227,205,0.05)',
    a07: 'rgba(239,227,205,0.07)',
    a08: 'rgba(239,227,205,0.08)',
    a09: 'rgba(239,227,205,0.09)',
    a10: 'rgba(239,227,205,0.10)',
    a12: 'rgba(239,227,205,0.12)',
    a20: 'rgba(239,227,205,0.20)',
    a28: 'rgba(239,227,205,0.28)',
    a60: 'rgba(239,227,205,0.60)',
  },
  slate950: {
    a24: 'rgba(15,17,22,0.24)',
  },
  slate975: {
    a30: 'rgba(8,9,12,0.30)',
    a34: 'rgba(8,9,12,0.34)',
    a24: 'rgba(8,9,12,0.24)',
  },
  burgundy500: {
    a18: 'rgba(139,30,33,0.18)',
    a24: 'rgba(139,30,33,0.24)',
    a30: 'rgba(139,30,33,0.30)',
    a40: 'rgba(139,30,33,0.40)',
  },
  red500: {
    a12: 'rgba(150,46,51,0.12)',
    a45: 'rgba(150,46,51,0.45)',
  },
  amber500: {
    a20: 'rgba(199,160,107,0.20)',
  },
  blue500: {
    a35: 'rgba(165,126,90,0.35)',
  },
  cyan400: {
    a25: 'rgba(177,145,116,0.25)',
  },
} as const;

export const gradient = {
  brand: 'linear-gradient(135deg, #8B1E21 0%, #5A1216 56%, #250809 100%)',
  brandSoft: 'linear-gradient(145deg, #EFE3CD 0%, #8B1E21 52%, #250809 100%)',
  surface: 'linear-gradient(155deg, #271017 0%, #171219 44%, #08090C 100%)',
} as const;

export const dardawillPalette = {
  base,
  slate,
  burgundy,
  blue,
  cyan,
  gray,
  status,
  chart,
  alpha,
  gradient,
} as const;
