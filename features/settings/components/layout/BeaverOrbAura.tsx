import React from 'react';
import { Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { withAlpha } from '@/shared/theme/color';
import type { AppTheme } from '@/shared/theme/types';
import type { createStyles } from './AppModeBeaverBadge.styles';

type OrbStyles = Pick<
  ReturnType<typeof createStyles>,
  'orbAuraWrap' | 'orbAuraPrimary' | 'orbAuraSecondary' | 'orbSoftRing' | 'orbGradient'
>;

type BeaverOrbAuraProps = {
  orbReveal: Animated.Value;
  orbMorph: Animated.Value;
  orbSpinPrimary: Animated.Value;
  orbSpinSecondary: Animated.Value;
  styles: OrbStyles;
  colors: AppTheme['colors'];
};

export function BeaverOrbAura({
  orbReveal,
  orbMorph,
  orbSpinPrimary,
  orbSpinSecondary,
  styles,
  colors,
}: BeaverOrbAuraProps) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orbAuraWrap,
        {
          opacity: orbReveal.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
          transform: [
            { scale: orbMorph.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] }) },
          ],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.orbAuraPrimary,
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
            withAlpha(colors.primary, 0.66),
            withAlpha(colors.info, 0.5),
            withAlpha(colors.accent, 0.42),
            'rgba(0,0,0,0)',
          ]}
          start={{ x: 0.08, y: 0.2 }}
          end={{ x: 0.88, y: 0.92 }}
          style={styles.orbGradient}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.orbAuraSecondary,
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
            withAlpha(colors.info, 0.56),
            withAlpha(colors.primaryPressed, 0.36),
            'rgba(0,0,0,0)',
          ]}
          start={{ x: 0.84, y: 0.14 }}
          end={{ x: 0.14, y: 0.92 }}
          style={styles.orbGradient}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.orbSoftRing,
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
            withAlpha(colors.primary, 0.4),
            withAlpha(colors.info, 0.34),
            withAlpha(colors.accent, 0.2),
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.orbGradient}
        />
      </Animated.View>
    </Animated.View>
  );
}
