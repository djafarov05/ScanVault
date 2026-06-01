import React from 'react';
import { StyleSheet } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { TAB_ROUTE_NAMES } from '@/shared/constants/Routes';
import { getTabOrderIndex, LEFT_SEGMENT_ROUTES, RIGHT_SEGMENT_ROUTES } from '../utils/tabBarConfig';

type TabRoute = BottomTabBarProps['state']['routes'][number];

const getOrderedRoutes = (routes: TabRoute[], routeNames: readonly string[]) =>
  routeNames
    .map((routeName) => routes.find((route) => route.name === routeName))
    .filter((route): route is TabRoute => Boolean(route));

export function useTabBarRoutes({
  state,
  descriptors,
}: Pick<BottomTabBarProps, 'state' | 'descriptors'>) {
  const validRoutes = React.useMemo(
    () =>
      state.routes.filter((route) => {
        const descriptor = descriptors[route.key];
        return descriptor && descriptor.options;
      }),
    [descriptors, state.routes],
  );
  const currentRoute = validRoutes[state.index];
  const currentDescriptor = currentRoute ? descriptors[currentRoute.key] : undefined;
  const tabBarStyle = currentDescriptor?.options?.tabBarStyle;
  const flatTabBarStyle = tabBarStyle ? StyleSheet.flatten(tabBarStyle as any) : undefined;
  const hideViaOptions = flatTabBarStyle?.display === 'none';
  const hideViaParams =
    currentRoute?.params && typeof currentRoute.params === 'object'
      ? (currentRoute.params as Record<string, unknown>).hideTabBar === true
      : false;
  const isHidden = hideViaOptions || hideViaParams;

  const orderedLeftRoutes = React.useMemo(
    () => getOrderedRoutes(validRoutes, LEFT_SEGMENT_ROUTES),
    [validRoutes],
  );
  const orderedRightRoutes = React.useMemo(
    () => getOrderedRoutes(validRoutes, RIGHT_SEGMENT_ROUTES),
    [validRoutes],
  );
  const activeRouteName = state.routes[state.index]?.name ?? TAB_ROUTE_NAMES.qrManager;
  const activeOrderIndex = React.useMemo(
    () => getTabOrderIndex(activeRouteName),
    [activeRouteName],
  );

  return {
    activeOrderIndex,
    currentRoute,
    isHidden,
    orderedLeftRoutes,
    orderedRightRoutes,
    validRoutes,
  };
}

export type TabBarRoute = TabRoute;
