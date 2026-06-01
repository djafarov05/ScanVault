import { StyleSheet } from 'react-native';
import type { AppTheme } from '@/shared/theme/types';

export const createSettingsViewStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    content: {
      flex: 1,
    },
    header: {
      paddingHorizontal: theme.spacing.xl,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
      alignItems: 'center',
    },
    title: {
      fontSize: theme.typography.titleLG.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      lineHeight: theme.typography.titleLG.lineHeight,
      color: theme.colors.textPrimary,
    },
    titleRow: {
      minHeight: theme.spacing.xxxl,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    scrollContent: {
      flex: 1,
    },
    group: {
      marginBottom: theme.spacing.xxl,
    },
    groupTitle: {
      fontSize: theme.typography.bodyLG.fontSize,
      fontWeight: theme.typography.titleMD.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xl,
    },
    groupTitleInline: {
      marginBottom: 0,
      paddingHorizontal: 0,
      flexShrink: 1,
    },
    groupTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xl,
      marginBottom: theme.spacing.sm,
    },
    appModeTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xl,
      marginBottom: theme.spacing.sm,
    },
    appModeOrbWrap: {
      width: 64,
      height: 64,
      alignItems: 'center',
      justifyContent: 'center',
    },
    groupMetaBadge: {
      flexShrink: 1,
      minWidth: 90,
      maxWidth: '64%',
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xxs,
    },
    groupMetaText: {
      fontSize: theme.typography.labelSM.fontSize,
      fontWeight: theme.typography.labelSM.fontWeight,
      color: theme.colors.textSecondary,
      textAlign: 'right',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginHorizontal: theme.spacing.xl,
      marginBottom: theme.spacing.xs,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
    },
    disabledSettingItem: {
      opacity: 0.55,
    },
    modalSettingItem: {
      marginHorizontal: 0,
      marginBottom: theme.spacing.sm,
    },
    destructiveSettingItem: {
      borderColor: theme.colors.danger,
      borderWidth: 1.25,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    iconContainer: {
      width: theme.spacing.xxxl,
      height: theme.spacing.xxxl,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.md,
    },
    destructiveIcon: {
      backgroundColor: theme.colors.destructiveSurface,
    },
    settingText: {
      flex: 1,
    },
    settingTitle: {
      fontSize: theme.typography.labelMD.fontSize,
      fontWeight: theme.typography.labelMD.fontWeight,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xxs,
    },
    disabledSettingTitle: {
      color: theme.colors.textMuted,
    },
    destructiveText: {
      color: theme.colors.danger,
    },
    settingSubtitle: {
      fontSize: theme.typography.bodySM.fontSize,
      color: theme.colors.textMuted,
    },
    disabledSettingSubtitle: {
      color: theme.colors.textMuted,
    },
    modalIcon: {
      position: 'relative',
      zIndex: 3,
    },
    toggleContainer: {
      width: 50,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.colors.switchTrackOff,
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    toggleCircle: {
      width: theme.spacing.xl,
      height: theme.spacing.xl,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.switchThumb,
      transform: [{ translateX: 0 }],
    },
  });
