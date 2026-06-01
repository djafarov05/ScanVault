import React from 'react';
import { Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { AppTheme } from '@/shared/theme/types';
import { withAlpha } from '@/shared/theme/color';
import type { TabBarStyles } from '../TabBar.styles';

type CenterOrbAuraProps = {
  kind: 'primary' | 'secondary' | 'ring';
  orbMorph: Animated.Value;
  orbSpinPrimary: Animated.Value;
  orbSpinSecondary: Animated.Value;
  styles: TabBarStyles;
  theme: AppTheme;
};

export function TabBarCenterOrbAura({
  kind,
  orbMorph,
  orbSpinPrimary,
  orbSpinSecondary,
  styles,
  theme,
}: CenterOrbAuraProps) {
  if (kind === 'primary') {
    return (
      <Animated.View
        style={[
          styles.centerOrbAuraPrimary,
          {
            opacity: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.34, 0.62] }),
            transform: [
              {
                rotate: orbSpinPrimary.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
              { scaleX: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.18] }) },
              { scaleY: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [1.14, 0.9] }) },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={[
            withAlpha(theme.colors.primary, 0.66),
            withAlpha(theme.colors.info, 0.5),
            withAlpha(theme.colors.accent, 0.42),
            'rgba(0,0,0,0)',
          ]}
          start={{ x: 0.08, y: 0.2 }}
          end={{ x: 0.88, y: 0.92 }}
          style={styles.centerOrbGradient}
        />
      </Animated.View>
    );
  }

  if (kind === 'secondary') {
    return (
      <Animated.View
        style={[
          styles.centerOrbAuraSecondary,
          {
            opacity: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.44] }),
            transform: [
              {
                rotate: orbSpinSecondary.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['360deg', '0deg'],
                }),
              },
              { scaleX: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [1.12, 0.86] }) },
              { scaleY: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.14] }) },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={[
            withAlpha(theme.colors.info, 0.56),
            withAlpha(theme.colors.primaryPressed, 0.36),
            'rgba(0,0,0,0)',
          ]}
          start={{ x: 0.84, y: 0.14 }}
          end={{ x: 0.14, y: 0.92 }}
          style={styles.centerOrbGradient}
        />
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.centerOrbSoftRing,
        {
          opacity: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.16, 0.34] }),
          transform: [
            { scale: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] }) },
            {
              rotate: orbSpinPrimary.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={[
          withAlpha(theme.colors.primary, 0.4),
          withAlpha(theme.colors.info, 0.34),
          withAlpha(theme.colors.accent, 0.2),
        ]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.centerOrbGradient}
      />
    </Animated.View>
  );
}
