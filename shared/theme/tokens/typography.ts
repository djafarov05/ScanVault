import type { TextStyle } from 'react-native';

export const typography = {
  titleXL: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  } satisfies TextStyle,
  titleXXL: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  } satisfies TextStyle,
  titleXXLStrong: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 30,
  } satisfies TextStyle,
  titleLG: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  } satisfies TextStyle,
  titleMD: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  } satisfies TextStyle,
  bodyLG: {
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 28,
  } satisfies TextStyle,
  bodyMD: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  } satisfies TextStyle,
  bodySM: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  } satisfies TextStyle,
  labelMD: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  } satisfies TextStyle,
  labelLG: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  } satisfies TextStyle,
  labelXS: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  } satisfies TextStyle,
  labelSM: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  } satisfies TextStyle,
  captionMD: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  } satisfies TextStyle,
  captionXS: {
    fontSize: 10,
    fontWeight: '400',
    lineHeight: 14,
  } satisfies TextStyle,
  captionXXS: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 12,
  } satisfies TextStyle,
  captionStrong: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  } satisfies TextStyle,
} as const;
