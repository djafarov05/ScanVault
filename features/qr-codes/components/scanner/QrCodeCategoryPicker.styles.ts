import { Platform, StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    modalRoot: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    picker: {
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    selectedText: {
      fontSize: theme.typography.bodyMD.fontSize,
      color: theme.colors.textPrimary,
      flex: 1,
    },
    overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.md,
      position: 'relative',
      zIndex: 1,
    },
    modalContentWrapper: {
      width: '96%',
      maxWidth: Platform.OS === 'android' ? 560 : 420,
      maxHeight: Platform.OS === 'android' ? '90%' : '78%',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      zIndex: 2,
    },
    blur: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 0,
    },
    modal: {
      backgroundColor: 'transparent',
      borderRadius: theme.radius.xl,
      width: '100%',
      maxHeight: '100%',
      minHeight: Platform.OS === 'android' ? 460 : 320,
      borderWidth: 1,
      borderColor: theme.colors.border,
      position: 'relative',
      zIndex: 2,
    },
    modalTitle: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      paddingVertical: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderStrong,
    },
    categoriesList: {
      maxHeight: Platform.OS === 'android' ? 620 : 400,
    },
    categoriesListContent: {
      paddingBottom: theme.spacing.md,
    },
    categoryItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderStrong,
    },
    categoryText: {
      fontSize: theme.typography.bodyMD.fontSize,
      color: theme.colors.textPrimary,
      flex: 1,
    },
    modalIcon: {
      position: 'relative',
      zIndex: 3,
    },
  });
