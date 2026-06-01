import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (_theme: AppTheme) =>
  StyleSheet.create({
    container: {
      ...StyleSheet.absoluteFillObject,
      overflow: 'hidden',
    },
    blurLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    scrim: {
      ...StyleSheet.absoluteFillObject,
    },
    pointerEventsNone: {
      pointerEvents: 'none',
    },
    webBackdropBlur: {
      backdropFilter: 'blur(24px)',
    } as any,
  });
