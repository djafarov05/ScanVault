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
    },
    header: {
      paddingTop: theme.spacing.xxxl,
      paddingBottom: 30,
      alignItems: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.sm,
      marginTop: theme.spacing.lg,
      height: 48,
      width: '100%',
    },
    searchIcon: {
      marginRight: theme.spacing.xs,
    },
    searchInput: {
      flex: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.bodyMD.fontSize,
      paddingVertical: 0,
    },
    clearButton: {
      padding: theme.spacing.xxs,
      marginLeft: theme.spacing.xs,
    },
    title: {
      fontSize: theme.typography.titleXXL.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.sm,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: theme.typography.bodyMD.fontSize,
      fontWeight: theme.typography.bodyMD.fontWeight,
      lineHeight: theme.typography.bodyMD.lineHeight,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    listContainer: {
      flex: 1,
      marginBottom: theme.spacing.lg,
    },
    list: {
      flex: 1,
    },
    languageItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    selectedItem: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.borderStrong,
    },
    languageContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    flagEmoji: {
      fontSize: theme.typography.titleXXL.fontSize,
      width: 50,
      textAlign: 'center',
    },
    languageText: {
      marginLeft: theme.spacing.md,
      flex: 1,
    },
    languageName: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
    },
    languageCode: {
      fontSize: theme.typography.bodySM.fontSize,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    selectedText: {
      color: theme.colors.textOnPrimary,
    },
    selectedSubText: {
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
      marginBottom: theme.spacing.lg,
    },
    continueText: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textOnPrimary,
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xxxl,
      paddingHorizontal: theme.spacing.lg,
    },
    emptyStateTitle: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing.md,
      textAlign: 'center',
    },
    emptyStateDescription: {
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      lineHeight: theme.typography.bodySM.lineHeight,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
      textAlign: 'center',
    },
    backButton: {
      position: 'absolute',
      top: 60,
      left: theme.spacing.xl,
      zIndex: 1,
      padding: theme.spacing.xs,
    },
  });
