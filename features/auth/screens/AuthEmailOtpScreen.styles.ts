import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

type CreateAuthEmailOtpStylesParams = {
  baseRowWidth: number;
  codeRowSidePadding: number;
};

export const createStyles = (theme: AppTheme, params: CreateAuthEmailOtpStylesParams) => {
  const { baseRowWidth, codeRowSidePadding } = params;

  return StyleSheet.create({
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
    },
    codeWrapper: {
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'nowrap',
      width: '100%',
      alignSelf: 'center',
      maxWidth: baseRowWidth + codeRowSidePadding * 2,
    },
    codeSlot: {
      width: theme.spacing.xxxl,
      height: 52,
      borderRadius: theme.radius.md,
      borderWidth: 2,
      borderColor: theme.colors.inputBorder,
      backgroundColor: theme.colors.backdrop,
      alignItems: 'center',
      justifyContent: 'center',
    },
    codeSlotFilled: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.successSurface,
    },
    codeText: {
      fontSize: theme.typography.titleMD.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
    },
    hiddenInput: {
      position: 'absolute',
      opacity: 0,
      height: 0,
      width: 0,
    },
    actionsRow: {
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.md,
    },
    resendButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      backgroundColor: theme.colors.successSurface,
    },
    resendText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.primary,
      letterSpacing: 0.5,
      textAlign: 'center',
    },
    changeEmailButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    changeEmailText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textPrimary,
      textDecorationLine: 'underline',
      textAlign: 'center',
    },
    disabledButton: {
      opacity: theme.opacity.disabled,
    },
    secondaryLink: {
      alignSelf: 'center',
    },
    secondaryLinkText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textSecondary,
    },
    footerBanner: {
      backgroundColor: theme.colors.successSurface,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: 18,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
    },
    footerBannerText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    statusText: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });
};
