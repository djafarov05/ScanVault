import React, { useMemo } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  type StyleProp,
  type TouchableOpacityProps,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { LUXURY_ACTION_BUTTON_THEME_IDS } from '@/shared/constants/Themes';

type ThemedActionButtonProps = TouchableOpacityProps & {
  gradientEnabled?: boolean;
  gradientColors?: readonly [string, string];
  style?: StyleProp<ViewStyle>;
};

export function ThemedActionButton({
  children,
  gradientEnabled = true,
  gradientColors,
  style,
  ...rest
}: ThemedActionButtonProps) {
  const { theme } = useAppTheme();
  const isLuxuryGradientTheme =
    gradientEnabled && LUXURY_ACTION_BUTTON_THEME_IDS.includes(theme.id);
  const resolvedGradientColors = gradientColors ?? theme.gradients.accentSurface;

  const gradientRadiusStyle = useMemo(() => {
    const flattenedStyle = StyleSheet.flatten(style) as ViewStyle | undefined;
    if (!flattenedStyle) return undefined;
    return {
      borderRadius: flattenedStyle.borderRadius,
      borderTopLeftRadius: flattenedStyle.borderTopLeftRadius,
      borderTopRightRadius: flattenedStyle.borderTopRightRadius,
      borderBottomLeftRadius: flattenedStyle.borderBottomLeftRadius,
      borderBottomRightRadius: flattenedStyle.borderBottomRightRadius,
    } satisfies ViewStyle;
  }, [style]);

  return (
    <TouchableOpacity {...rest} style={[style, isLuxuryGradientTheme ? styles.gradientHost : null]}>
      {isLuxuryGradientTheme ? (
        <LinearGradient
          colors={resolvedGradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          pointerEvents="none"
          style={[styles.gradientFill, gradientRadiusStyle]}
        />
      ) : null}
      <View style={isLuxuryGradientTheme ? styles.contentLayer : null}>{children}</View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradientHost: {
    position: 'relative',
    overflow: 'hidden',
  },
  gradientFill: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  contentLayer: {
    zIndex: 1,
  },
});
