import React from 'react';
import { BlurView } from 'expo-blur';
import { Animated, Dimensions, Easing, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/components/GlassOverlay.styles';
import type { GlassOverlayProps } from '@/shared/types/Glass';
import { isAndroid, isWeb, isNative } from '@/shared/utils/Platform';
import { LIGHT_SURFACE_THEME_IDS, THEME_IDS } from '@/shared/constants/Themes';

const SHOULD_USE_NATIVE_DRIVER = isNative;
const getScreenBounds = () => Dimensions.get('screen');

// On Android, BlurView renders the entire screen through a GPU blur pass
// (experimentalBlurMethod: 'dimezisBlurView'). This is extremely GPU-intensive
// and causes dropped frames during modal animations. We use a solid scrim instead.
export function GlassOverlay({
  children,
  intensity,
  tint,
  scrimOpacity,
  style,
  visible = true,
  duration = 280,
  progress,
}: GlassOverlayProps) {
  const { theme } = useAppTheme();
  const styles = React.useMemo(() => createStyles(theme), [theme]);
  const isLightTheme = LIGHT_SURFACE_THEME_IDS.includes(theme.id);
  const isDardawillTheme = theme.id === THEME_IDS.dardawill;
  const resolvedTint = tint ?? theme.blur.overlayTint;
  const resolvedIntensity = intensity ?? (isDardawillTheme ? 74 : 60);
  const resolvedScrimOpacity =
    scrimOpacity ?? (isDardawillTheme ? 0.14 : isLightTheme ? 0.22 : 0.28);
  const overlayOpacity = React.useRef(new Animated.Value(visible ? 1 : 0)).current;
  const [screenBounds, setScreenBounds] = React.useState(getScreenBounds);

  React.useEffect(() => {
    if (isAndroid) return;

    const subscription = Dimensions.addEventListener('change', ({ screen }) => {
      setScreenBounds(screen);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  React.useEffect(() => {
    if (progress) return;

    if (isAndroid) {
      overlayOpacity.setValue(visible ? 1 : 0);
      return;
    }

    Animated.timing(overlayOpacity, {
      toValue: visible ? 1 : 0,
      duration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: SHOULD_USE_NATIVE_DRIVER,
    }).start();
  }, [duration, overlayOpacity, progress, visible]);

  if (!visible) return null;

  if (isAndroid) {
    // Skip BlurView on Android — use an opaque scrim only. The scrim provides
    // the visual separation needed for modals without the full-screen GPU blur cost.
    const androidScrimOpacity =
      scrimOpacity ?? (isDardawillTheme ? 0.72 : isLightTheme ? 0.54 : 0.64);

    return (
      <View
        style={[
          styles.container,
          { width: screenBounds.width, height: screenBounds.height },
          style,
        ]}
        pointerEvents="none"
      >
        <View
          style={[
            styles.scrim,
            styles.pointerEventsNone,
            { backgroundColor: theme.colors.scrim, opacity: androidScrimOpacity },
          ]}
        />
        {children}
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        styles.pointerEventsNone,
        style,
        { opacity: progress ?? overlayOpacity },
      ]}
      collapsable={false}
    >
      <BlurView
        intensity={resolvedIntensity}
        tint={resolvedTint}
        style={[
          styles.blurLayer,
          styles.pointerEventsNone,
          isWeb ? (styles.webBackdropBlur as unknown as ViewStyle) : null,
        ]}
      />
      <View
        style={[
          styles.scrim,
          styles.pointerEventsNone,
          { backgroundColor: theme.colors.scrim },
          { opacity: resolvedScrimOpacity },
        ]}
      />
      {children}
    </Animated.View>
  );
}
