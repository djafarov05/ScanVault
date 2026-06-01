import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    modalRoot: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    picker: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      minHeight: 48,
    },
    selectedItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      gap: theme.spacing.sm,
    },
    selectedText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.bodyMD.fontSize,
      flex: 1,
    },
    modalOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      position: 'relative',
      zIndex: 1,
    },
    blur: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 0,
    },
    modalContentWrapper: {
      width: '100%',
      maxWidth: 520,
      maxHeight: '96%',
      alignSelf: 'center',
      alignItems: 'center',
      position: 'relative',
      zIndex: 2,
    },
    modalContent: {
      backgroundColor: 'transparent',
      borderRadius: theme.radius.xl,
      width: '100%',
      maxHeight: '100%',
      borderWidth: 1,
      borderColor: theme.colors.border,
      position: 'relative',
      zIndex: 2,
    },
    modalHeader: {
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderStrong,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      borderWidth: 2,
      borderColor: theme.colors.inputBorderStrong,
      paddingHorizontal: theme.spacing.sm,
      marginTop: theme.spacing.md,
      height: 48,
    },
    searchIcon: {
      marginRight: theme.spacing.xs,
    },
    modalIcon: {
      position: 'relative',
      zIndex: 3,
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
    modalTitle: {
      fontSize: theme.typography.titleMD.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    optionsList: {
      height: 380,
      maxHeight: 380,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderStrong,
    },
    optionContent: {
      flex: 1,
    },
    optionName: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
    },
    optionCode: {
      fontSize: theme.typography.bodySM.fontSize,
      color: theme.colors.textMuted,
      marginTop: 2,
    },
    cancelButton: {
      padding: theme.spacing.lg,
      alignItems: 'center',
    },
    cancelText: {
      fontSize: theme.typography.labelMD.fontSize,
      color: theme.colors.textMuted,
      fontWeight: theme.typography.labelMD.fontWeight,
    },
    flagEmoji: {
      fontSize: theme.typography.titleLG.fontSize,
      marginRight: theme.spacing.sm,
    },
    emptyState: {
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
      color: theme.colors.textMuted,
      marginTop: theme.spacing.xs,
      textAlign: 'center',
    },
  });
