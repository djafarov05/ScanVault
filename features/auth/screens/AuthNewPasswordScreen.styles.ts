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
    content: {
      flex: 1,
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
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
    inputContainer: {
      position: 'relative',
    },
    input: {
      height: 56,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingRight: 48,
      fontSize: theme.typography.bodyMD.fontSize,
      color: theme.colors.textPrimary,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
    },
    eyeButton: {
      position: 'absolute',
      right: theme.spacing.md,
      top: 18,
      padding: theme.spacing.xxs,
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
    inputError: {
      borderColor: theme.colors.danger,
      borderWidth: 2,
    },
    errorText: {
      fontSize: theme.typography.captionMD.fontSize,
      color: theme.colors.danger,
      marginBottom: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xxs,
    },
    successToast: {
      position: 'absolute',
      bottom: 100,
      left: theme.spacing.xl,
      right: theme.spacing.xl,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      alignItems: 'center',
      zIndex: 1000,
    },
    successToastText: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
  });
