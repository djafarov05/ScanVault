import React from 'react';
import { Pressable, Text } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { AppTheme } from '@/shared/theme/types';
import type { TabBarStyles } from '../TabBar.styles';
import type { TabBarRoute } from '../hooks/useTabBarRoutes';
import { TAB_ICON_BY_ROUTE } from '../utils/tabBarConfig';

type TabBarItemProps = {
  descriptors: BottomTabBarProps['descriptors'];
  navigation: BottomTabBarProps['navigation'];
  route: TabBarRoute;
  state: BottomTabBarProps['state'];
  styles: TabBarStyles;
  theme: AppTheme;
};

export function TabBarItem({
  descriptors,
  navigation,
  route,
  state,
  styles,
  theme,
}: TabBarItemProps) {
  const descriptor = descriptors[route.key];
  if (!descriptor) {
    return null;
  }

  const { options } = descriptor;
  const label =
    options.tabBarLabel !== undefined
      ? options.tabBarLabel
      : options.title !== undefined
        ? options.title
        : route.name;
  const routeIndex = state.routes.findIndex((candidate) => candidate.key === route.key);
  const isFocused = routeIndex >= 0 ? state.index === routeIndex : false;
  const IconComponent = TAB_ICON_BY_ROUTE[route.name as keyof typeof TAB_ICON_BY_ROUTE];

  if (!IconComponent) {
    return null;
  }

  const onPress = () => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  return (
    <Pressable
      key={route.key}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel || route.name}
      testID={(options as any)?.tabBarTestID ?? route.name}
      onPress={onPress}
      style={({ pressed }) => [styles.tabItem, pressed && styles.tabItemPressed]}
    >
      <IconComponent
        color={isFocused ? theme.navigation.tabBarItemActive : theme.navigation.tabBarItemInactive}
        size={22}
      />
      <Text
        style={[
          styles.tabLabel,
          { color: theme.navigation.tabBarItemInactive },
          isFocused && { color: theme.navigation.tabBarItemActive },
        ]}
        numberOfLines={2}
      >
        {label as string}
      </Text>
    </Pressable>
  );
}
