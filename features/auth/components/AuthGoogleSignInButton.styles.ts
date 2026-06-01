import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';
import { THEME_IDS } from '@/shared/constants/Themes';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    button: {
      backgroundColor: theme.colors.codeBackground,
      borderWidth: theme.id === THEME_IDS.horizon ? 1 : 0,
      borderColor: theme.id === THEME_IDS.horizon ? theme.colors.borderStrong : 'transparent',
      borderRadius: theme.radius.lg,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xxl,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: theme.spacing.xs,
    },
    disabledButton: {
      opacity: theme.opacity.overlay,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
    },
    badge: {
      width: theme.spacing.lg,
      height: theme.spacing.lg,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonText: {
      color: theme.colors.codeForeground,
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
    },
  });
