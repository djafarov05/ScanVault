import { Platform, StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      marginBottom: theme.spacing.md,
    },
    label: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
    },
    input: {
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontSize: theme.typography.bodyMD.fontSize,
      color: theme.colors.textPrimary,
      borderWidth: 2,
      borderColor: theme.colors.inputBorderStrong,
      overflow: 'hidden',
    },
    inputError: {
      borderColor: theme.colors.danger,
      backgroundColor: theme.colors.destructiveSurface,
      ...Platform.select({
        web: {},
        default: {
          elevation: 4,
        },
      }),
    },
    errorText: {
      fontSize: theme.typography.captionMD.fontSize,
      color: theme.colors.danger,
      marginTop: theme.spacing.xxs,
      marginLeft: theme.spacing.xxs,
    },
  });
