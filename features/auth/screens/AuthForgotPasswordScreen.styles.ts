import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    safeArea: {
      flex: 1,
      paddingHorizontal: theme.spacing.xl,
      justifyContent: 'space-between',
    },
    backButton: {
      padding: theme.spacing.xs,
      alignSelf: 'flex-start',
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.xxl,
    },
    heading: {
      fontSize: theme.typography.titleXL.fontSize,
      fontWeight: theme.typography.titleXL.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      lineHeight: theme.typography.bodyMD.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: theme.spacing.md,
    },
    form: {
      width: '100%',
      gap: theme.spacing.md,
    },
    successCard: {
      width: '100%',
      backgroundColor: theme.colors.successSurface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.success,
      padding: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    successText: {
      flex: 1,
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textPrimary,
    },
    submitButton: {
      height: 56,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: theme.spacing.xs,
    },
    submitButtonText: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
    disabledButton: {
      opacity: theme.opacity.disabled,
    },
    secondaryButton: {
      height: 52,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceElevated,
    },
    secondaryButtonText: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
    },
    secondaryLink: {
      alignSelf: 'center',
    },
    secondaryLinkText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textSecondary,
    },
  });
