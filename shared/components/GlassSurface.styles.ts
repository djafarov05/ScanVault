import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: 'relative',
      overflow: 'hidden',
    },
    blurLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    scrim: {
      ...StyleSheet.absoluteFillObject,
    },
    accentGradientLayer: {
      ...StyleSheet.absoluteFillObject,
      opacity: theme.effects.glass.accentGradientOpacity,
    },
    accentSheenLayer: {
      ...StyleSheet.absoluteFillObject,
      opacity: theme.effects.glass.accentSheenOpacity,
    },
    depthLayer: {
      ...StyleSheet.absoluteFillObject,
      opacity: theme.effects.glass.depthOpacity,
    },
    glassEdgeLayer: {
      ...StyleSheet.absoluteFillObject,
      borderWidth: theme.effects.glass.edgeBorderWidth,
      borderColor: theme.effects.glass.edgeBorderColor,
      backgroundColor: theme.effects.glass.edgeBackgroundColor,
    },
    pointerEventsNone: {
      pointerEvents: 'none',
    },
    webBackdropBlur: {
      backdropFilter: 'blur(28px)',
    } as any,
  });
