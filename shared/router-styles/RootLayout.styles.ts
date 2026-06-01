import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    stackContent: {
      backgroundColor: theme.colors.background,
    },
    hiddenStackContent: {
      opacity: 0,
    },
  });
