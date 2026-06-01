import React from 'react';
import { Animated, View } from 'react-native';
import { ArrowUp, Lock } from 'lucide-react-native';
import type { AppTheme } from '@/shared/theme/types';
import type { TabBarStyles } from '../TabBar.styles';

type CenterModeBadgeProps = {
  modeIconMorph: Animated.Value;
  styles: TabBarStyles;
  theme: AppTheme;
};

export function TabBarCenterModeBadge({ modeIconMorph, styles, theme }: CenterModeBadgeProps) {
  return (
    <View style={styles.centerActionBadgeFrame}>
      <Animated.View
        style={[
          styles.centerActionBadge,
          styles.centerActionBadgeOnline,
          {
            opacity: modeIconMorph,
            transform: [
              { scale: modeIconMorph.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
            ],
          },
        ]}
      >
        <ArrowUp size={11} color={theme.colors.textOnPrimary} strokeWidth={2.6} />
      </Animated.View>
      <Animated.View
        style={[
          styles.centerActionBadge,
          styles.centerActionBadgeOffline,
          {
            opacity: modeIconMorph.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
              { scale: modeIconMorph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) },
            ],
          },
        ]}
      >
        <Lock size={10} color={theme.colors.textOnPrimary} strokeWidth={2.4} />
      </Animated.View>
    </View>
  );
}
