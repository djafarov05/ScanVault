import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.backdrop,
    },
    headerButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.surfaceElevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerInfo: {
      flex: 1,
      marginHorizontal: theme.spacing.md,
    },
    headerTitle: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
    },
    headerSubtitle: {
      fontSize: theme.typography.bodySM.fontSize,
      color: theme.colors.primary,
      marginTop: 2,
    },
    codeContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.lg,
    },
    expandedBarcodeContainer: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    codeWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
      maxWidth: '100%',
      maxHeight: '100%',
    },
    footer: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.lg,
      alignItems: 'center',
    },
    compactFooter: {
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.md,
    },
    footerText: {
      fontSize: theme.typography.bodyMD.fontSize,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.md,
    },
    errorText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.bodyLG.fontSize,
      textAlign: 'center',
      marginTop: 100,
    },
  });
