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
    animatedCard: {},
    header: {
      marginBottom: 60,
    },
    titleContainer: {
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
    },
    title: {
      fontSize: theme.typography.titleXL.fontSize,
      fontWeight: theme.typography.titleXL.fontWeight,
      lineHeight: theme.typography.titleXL.lineHeight,
      color: theme.colors.textPrimary,
    },
    subtitle: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      lineHeight: theme.typography.bodyMD.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    modesContainer: {
      gap: theme.spacing.lg,
      marginBottom: theme.spacing.xxxl,
    },
    modeCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.xl,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    selectedCard: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.borderStrong,
    },
    modeTitle: {
      fontSize: theme.typography.titleMD.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
    selectedText: {
      color: theme.colors.textOnPrimary,
    },
    modeDescription: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    selectedDescription: {
      color: theme.colors.textOnPrimary,
    },
    continueButton: {
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xxl,
      borderRadius: theme.radius.lg,
      gap: theme.spacing.xs,
    },
    continueText: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
  });
