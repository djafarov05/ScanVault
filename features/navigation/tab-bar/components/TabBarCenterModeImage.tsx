import React from 'react';
import { Animated, Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { AppTheme } from '@/shared/theme/types';
import { withAlpha } from '@/shared/theme/color';
import type { TabBarStyles } from '../TabBar.styles';
import {
  CENTER_ICON_MAX_OPACITY,
  ONLINE_BOBR_ICON,
  PRIVATE_BOBR_ICON,
} from '../utils/tabBarConfig';

type CenterModeImageProps = {
  modeIconMorph: Animated.Value;
  styles: TabBarStyles;
  theme: AppTheme;
};

export function TabBarCenterModeImage({ modeIconMorph, styles, theme }: CenterModeImageProps) {
  return (
    <View style={styles.centerImageWrap}>
      <Animated.View
        style={[
          styles.centerActionImageLayer,
          {
            opacity: modeIconMorph.interpolate({
              inputRange: [0, 1],
              outputRange: [0, CENTER_ICON_MAX_OPACITY],
            }),
            transform: [
              { scale: modeIconMorph.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
            ],
          },
        ]}
      >
        <Image source={ONLINE_BOBR_ICON} style={styles.centerActionImage} resizeMode="cover" />
      </Animated.View>
      <Animated.View
        style={[
          styles.centerActionImageLayer,
          {
            opacity: modeIconMorph.interpolate({
              inputRange: [0, 1],
              outputRange: [CENTER_ICON_MAX_OPACITY, 0],
            }),
            transform: [
              { scale: modeIconMorph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) },
            ],
          },
        ]}
      >
        <Image source={PRIVATE_BOBR_ICON} style={styles.centerActionImage} resizeMode="cover" />
      </Animated.View>
      <View pointerEvents="none" style={styles.centerImageShadeWrap}>
        <LinearGradient
          colors={[
            withAlpha(theme.colors.surfaceElevated, 0.34),
            withAlpha(theme.colors.background, 0.18),
            withAlpha(theme.colors.scrim, 0.36),
          ]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={styles.centerImageShade}
        />
      </View>
    </View>
  );
}
