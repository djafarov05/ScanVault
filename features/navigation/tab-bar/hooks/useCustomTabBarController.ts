import React from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useApp } from '@/providers/app-provider';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { isIos, isWeb } from '@/shared/utils/Platform';
import { createTabBarStyles } from '../TabBar.styles';
import { useTabBarAnimationState } from './useTabBarAnimationState';
import { useTabBarAssistantAction } from './useTabBarAssistantAction';
import { useTabBarIndicator } from './useTabBarIndicator';
import { useTabBarRoutes } from './useTabBarRoutes';

export function useCustomTabBarController(props: BottomTabBarProps) {
  const { theme } = useAppTheme();
  const { appMode, showToast, pendingOcrCodeImports } = useApp();
  const { t } = useI18n();
  const styles = React.useMemo(() => createTabBarStyles(theme), [theme]);
  const routeState = useTabBarRoutes(props);
  const assistant = useTabBarAssistantAction({
    appMode,
    pendingOcrCodeImports,
    showToast,
    t,
  });
  const animations = useTabBarAnimationState({
    activeOrderIndex: routeState.activeOrderIndex,
    appMode,
    isHidden: routeState.isHidden,
    shouldShowAssistantLoader: assistant.shouldShowAssistantLoader,
  });
  const indicator = useTabBarIndicator({
    leftRouteCount: routeState.orderedLeftRoutes.length,
    rightRouteCount: routeState.orderedRightRoutes.length,
    tabOrderProgress: animations.tabOrderProgress,
  });
  const [isCenterHovered, setIsCenterHovered] = React.useState(false);

  return {
    ...routeState,
    ...assistant,
    ...animations,
    ...indicator,
    descriptors: props.descriptors,
    isCenterHovered,
    navigation: props.navigation,
    setIsCenterHovered,
    styles,
    supportsBlur: isIos || isWeb,
    t,
    theme,
  };
}

export type CustomTabBarController = ReturnType<typeof useCustomTabBarController>;
