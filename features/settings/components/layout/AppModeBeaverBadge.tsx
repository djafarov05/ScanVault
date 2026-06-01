import React from 'react';
import { Animated, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import onlineBobrIcon from '@/assets/images/online_bobr.png';
import privateBobrIcon from '@/assets/images/private_bobr.png';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import { isAndroid, isIos, isWeb } from '@/shared/utils/Platform';
import { withAlpha } from '@/shared/theme/color';
import { createStyles } from './AppModeBeaverBadge.styles';
import { BeaverOrbAura } from './BeaverOrbAura';
import { useBeaverBadgeAnimations } from './useBeaverBadgeAnimations';

const BLUR_INTENSITY = 64;
const ANDROID_BLUR_INTENSITY = 38;
const MODE_ICON_MAX_OPACITY = 0.72;

type AppModeBeaverBadgeProps = {
  appMode: AppMode;
  size?: number;
};

export function AppModeBeaverBadge({ appMode, size = 60 }: AppModeBeaverBadgeProps) {
  const { theme } = useAppTheme();
  const isOnlineMode = appMode === APP_MODES.online;
  const supportsBlur = isIos || isWeb;
  const imageInset = Math.max(8, Math.round(size * 0.1));
  const imageSize = size - imageInset * 2;

  const anim = useBeaverBadgeAnimations(isOnlineMode);
  const styles = React.useMemo(
    () => createStyles(size, imageSize, theme),
    [imageSize, size, theme],
  );

  return (
    <View style={styles.root}>
      <View style={styles.ring}>
        <View style={styles.glassLayer} pointerEvents="none">
          {supportsBlur ? (
            <BlurView
              intensity={BLUR_INTENSITY}
              tint={theme.navigation.tabBarBlurTint}
              style={styles.glassShell}
            >
              <View style={styles.glassInnerDecor} />
            </BlurView>
          ) : (
            <View
              style={[
                styles.glassShell,
                styles.glassShellFallback,
                isAndroid ? styles.glassShellFallbackAndroid : null,
              ]}
            >
              {isAndroid ? (
                <BlurView
                  intensity={ANDROID_BLUR_INTENSITY}
                  tint="default"
                  style={styles.androidBlurLayer}
                  experimentalBlurMethod="dimezisBlurView"
                />
              ) : null}
              <View style={styles.androidGlassOverlay} />
              <View style={styles.glassInnerDecor} />
            </View>
          )}
        </View>

        {isOnlineMode && (
          <BeaverOrbAura
            orbReveal={anim.orbReveal}
            orbMorph={anim.orbMorph}
            orbSpinPrimary={anim.orbSpinPrimary}
            orbSpinSecondary={anim.orbSpinSecondary}
            styles={styles}
            colors={theme.colors}
          />
        )}

        <View style={styles.imageWrap}>
          <Animated.View
            style={[
              styles.imageLayer,
              {
                opacity: anim.modeIconMorph.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, MODE_ICON_MAX_OPACITY],
                }),
                transform: [
                  {
                    scale: anim.modeIconMorph.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.97, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <ExpoImage
              source={onlineBobrIcon}
              style={styles.image}
              contentFit="cover"
              transition={0}
              cachePolicy="memory-disk"
            />
          </Animated.View>
          <Animated.View
            style={[
              styles.imageLayer,
              {
                opacity: anim.modeIconMorph.interpolate({
                  inputRange: [0, 1],
                  outputRange: [MODE_ICON_MAX_OPACITY, 0],
                }),
                transform: [
                  {
                    scale: anim.modeIconMorph.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 0.97],
                    }),
                  },
                ],
              },
            ]}
          >
            <ExpoImage
              source={privateBobrIcon}
              style={styles.image}
              contentFit="cover"
              transition={0}
              cachePolicy="memory-disk"
            />
          </Animated.View>
          <View pointerEvents="none" style={styles.imageShadeWrap}>
            <LinearGradient
              colors={[
                withAlpha(theme.colors.surfaceElevated, 0.34),
                withAlpha(theme.colors.background, 0.18),
                withAlpha(theme.colors.scrim, 0.36),
              ]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.imageShade}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
