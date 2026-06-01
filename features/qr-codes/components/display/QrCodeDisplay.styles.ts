import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    outerContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewCard: {
      backgroundColor: theme.colors.codeBackground,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.codeBorder,
      shadowColor: '#000000',
      shadowOpacity: 0.08,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 4,
    },
    rotatedContainer: {
      padding: theme.spacing.sm,
    },
    codeArea: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    textContainer: {
      width: '100%',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.sm,
    },
    dataText: {
      fontSize: theme.typography.bodySM.fontSize,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: theme.spacing.md,
      maxWidth: '94%',
    },
    webQRFallback: {
      backgroundColor: theme.colors.codeBackgroundMuted,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.colors.codeBorder,
    },
    webFallbackText: {
      fontSize: theme.typography.captionXS.fontSize,
      color: theme.colors.textMuted,
      marginTop: theme.spacing.xs,
    },
    barcodeContainer: {
      backgroundColor: theme.colors.codeBackground,
      borderRadius: theme.radius.md,
      padding: theme.spacing.xs,
      alignItems: 'center',
      justifyContent: 'center',
    },
    barcodeSvgWrap: {
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      borderRadius: theme.radius.sm,
      backgroundColor: '#FFFFFF',
    },
    rotatedBarcodeViewport: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'visible',
    },
    rotatedBarcodeSurface: {
      transform: [{ rotate: '90deg' }],
    },
    rotatedInvalidWrap: {
      maxWidth: '88%',
      maxHeight: '70%',
    },
    barcodeInvalidWrap: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.sm,
    },
    barcodeInvalidText: {
      fontSize: theme.typography.captionXS.fontSize,
      color: theme.colors.codeForeground,
      opacity: 0.76,
      textAlign: 'center',
    },
    copyValueButton: {
      marginTop: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.codeBorder,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.codeBackgroundMuted,
    },
    copyValueButtonText: {
      fontSize: theme.typography.captionXS.fontSize,
      color: theme.colors.codeForeground,
      textAlign: 'center',
    },
  });
