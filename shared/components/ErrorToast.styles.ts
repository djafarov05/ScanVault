import { Platform, StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      top: 60,
      left: theme.spacing.md,
      right: theme.spacing.md,
      zIndex: 1000,
    },
    content: {
      backgroundColor: theme.colors.modalSheetBackground,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.danger,
      ...Platform.select({
        web: {},
        default: {
          elevation: 8,
        },
      }),
      position: 'relative',
      zIndex: 2,
    },
    contentSuccess: {
      borderColor: theme.colors.success,
    },
    message: {
      flex: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.bodySM.fontSize,
      fontWeight: theme.typography.bodySM.fontWeight,
      marginLeft: theme.spacing.sm,
      marginRight: theme.spacing.xs,
    },
    modalIcon: {
      position: 'relative',
      zIndex: 3,
    },
    closeButton: {
      padding: theme.spacing.xxs,
    },
  });
