import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    safeContent: {
      flex: 1,
    },
    content: {
      flex: 1,
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
      paddingHorizontal: theme.spacing.xl,
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: theme.spacing.xxxl,
    },
    title: {
      fontSize: theme.typography.titleXL.fontSize,
      fontWeight: theme.typography.titleXL.fontWeight,
      lineHeight: theme.typography.titleXL.lineHeight,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      marginBottom: theme.spacing.sm,
    },
    subtitle: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.bodyMD.lineHeight,
    },
    form: {
      marginBottom: theme.spacing.xxxl,
    },
    passwordFieldWrap: {
      position: 'relative',
    },
    passwordInput: {
      paddingRight: 48,
    },
    passwordToggleButton: {
      position: 'absolute',
      right: theme.spacing.md,
      top: 10,
      padding: theme.spacing.xxs,
    },
    authButton: {
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xxl,
      borderRadius: theme.radius.lg,
      gap: theme.spacing.xs,
      marginTop: theme.spacing.xs,
    },
    disabledButton: {
      opacity: theme.opacity.muted,
    },
    authButtonText: {
      fontSize: theme.typography.bodyLG.fontSize,
      lineHeight: theme.typography.bodyLG.lineHeight,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
    switchContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: theme.spacing.xl,
      gap: theme.spacing.xxs,
    },
    switchText: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      lineHeight: theme.typography.bodyMD.lineHeight,
      color: theme.colors.textSecondary,
    },
    switchLink: {
      fontSize: theme.typography.labelMD.fontSize,
      lineHeight: theme.typography.labelMD.lineHeight,
      color: theme.colors.primary,
      fontWeight: theme.typography.labelMD.fontWeight,
    },
    modalIcon: {
      position: 'relative',
      zIndex: 3,
    },
    forgotPasswordLink: {
      alignSelf: 'center',
      marginTop: theme.spacing.md,
    },
    forgotPasswordText: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
      textDecorationLine: 'underline',
    },
    backButton: {
      position: 'absolute',
      top: 60,
      left: theme.spacing.xl,
      zIndex: 1,
      padding: theme.spacing.xs,
    },
    successOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      zIndex: 900,
    },
    successContent: {
      backgroundColor: 'transparent',
      borderRadius: theme.radius.xl,
      padding: theme.spacing.xxl,
      alignItems: 'center',
      marginHorizontal: theme.spacing.xxxl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      position: 'relative',
      zIndex: 2,
    },
    successTitle: {
      fontSize: theme.typography.titleLG.fontSize,
      lineHeight: theme.typography.titleLG.lineHeight,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.xs,
      textAlign: 'center',
      fontWeight: theme.typography.titleMD.fontWeight,
    },
    successMessage: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.bodyMD.lineHeight,
    },
  });
