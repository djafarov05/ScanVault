import React from 'react';
import { Tabs } from 'expo-router';
import { useI18n } from '@/shared/hooks/useI18n';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { CustomTabBar } from '@/features/navigation/tab-bar/components/CustomTabBar';
import { TAB_SCREENS } from '@/features/navigation/tab-bar/utils/tabBarConfig';

export default function TabLayout() {
  const { t } = useI18n();
  const { theme } = useAppTheme();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.navigation.sceneBackground },
      }}
    >
      {TAB_SCREENS.map(({ Icon, name, titleKey }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(titleKey),
            tabBarIcon: ({ color, size }) => <Icon color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
