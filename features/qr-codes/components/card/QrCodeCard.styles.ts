import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
    },
    cardPressable: {
      borderRadius: theme.radius.lg,
    },
    content: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    iconContainer: {
      width: theme.spacing.xxxl,
      height: theme.spacing.xxxl,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.successSurface,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.sm,
    },
    info: {
      flex: 1,
    },
    label: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xxs,
    },
    category: {
      fontSize: theme.typography.bodySM.fontSize,
      color: theme.colors.textSecondary,
    },
    type: {
      fontSize: theme.typography.captionStrong.fontSize,
      fontWeight: theme.typography.captionStrong.fontWeight,
      color: theme.colors.primary,
      backgroundColor: theme.colors.successSurface,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.xxs,
      borderRadius: 6,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    date: {
      fontSize: theme.typography.captionMD.fontSize,
      color: theme.colors.textMuted,
    },
    dateMeta: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    aiBadge: {
      marginLeft: 6,
      minWidth: 18,
      height: 18,
      paddingHorizontal: theme.spacing.xxs,
      borderRadius: 9,
      backgroundColor: theme.colors.warning,
      alignItems: 'center',
      justifyContent: 'center',
    },
    aiBadgeText: {
      fontSize: theme.typography.captionXXS.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
    actions: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
    },
    actionButton: {
      width: theme.spacing.xxl,
      height: theme.spacing.xxl,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.successSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteAction: {
      backgroundColor: theme.colors.destructiveSurface,
    },
    quickActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
    },
    quickViewAction: {
      width: 48,
      height: 48,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.successSurface,
      borderWidth: 1,
      borderColor: theme.colors.inputBorderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickDeleteAction: {
      width: 48,
      height: 48,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.destructiveSurface,
      borderWidth: 1,
      borderColor: theme.colors.destructiveBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disabledAction: {
      opacity: 0.45,
    },
    swipeActionContainer: {
      width: 108,
      marginBottom: theme.spacing.sm,
      borderRadius: theme.radius.lg,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    swipeEditActionContainer: {
      backgroundColor: theme.colors.successSurface,
      borderWidth: 1,
      borderColor: theme.colors.inputBorderStrong,
      marginRight: theme.spacing.sm,
    },
    swipeDeleteActionContainer: {
      width: 136,
      backgroundColor: theme.colors.destructiveSurface,
      borderWidth: 1,
      borderColor: theme.colors.destructiveBorder,
      marginLeft: theme.spacing.sm,
    },
    swipeActionButton: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xs,
      gap: theme.spacing.xxs,
    },
    swipeActionLabel: {
      fontSize: theme.typography.labelXS.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    swipeDeleteActionLabel: {
      color: theme.colors.danger,
    },
  });
