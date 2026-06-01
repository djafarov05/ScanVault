import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.xxl,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      paddingVertical: theme.spacing.xxxl,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.modalSheetBackground,
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    iconBadge: {
      width: 52,
      height: 52,
      borderRadius: theme.radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      marginBottom: theme.spacing.xs,
    },
    title: {
      fontSize: theme.typography.titleXL.fontSize,
      fontWeight: theme.typography.titleXL.fontWeight,
      lineHeight: theme.typography.titleXL.lineHeight,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    link: {
      marginTop: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xxl,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primary,
      overflow: 'hidden',
    },
    linkText: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      lineHeight: theme.typography.labelMD.lineHeight,
      color: theme.colors.textOnPrimary,
      textAlign: 'center',
    },
  });
