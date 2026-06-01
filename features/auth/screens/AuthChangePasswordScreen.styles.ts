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
    },
    backButton: {
      padding: theme.spacing.xs,
      alignSelf: 'flex-start',
    },
    scrollView: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.xxl,
      paddingVertical: theme.spacing.xxxl,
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
    statusText: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    infoCard: {
      width: '100%',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      padding: theme.spacing.lg,
      gap: theme.spacing.sm,
    },
    infoTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.md,
    },
    infoTitle: {
      flex: 1,
      fontSize: theme.typography.titleMD.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      lineHeight: theme.typography.titleMD.lineHeight,
      color: theme.colors.textPrimary,
    },
    googleLogoBadge: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.codeBackground,
    },
    infoMessage: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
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
    localErrorContainer: {
      backgroundColor: theme.colors.destructiveSurface,
      borderRadius: theme.radius.sm,
      padding: theme.spacing.sm,
      marginTop: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.destructiveBorder,
    },
    localErrorText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.bodySM.fontSize,
      textAlign: 'center',
    },
  });
