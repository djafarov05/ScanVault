import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useI18n } from '@/shared/hooks/useI18n';
import { isIos, isWeb } from '@/shared/utils/Platform';

type SavedCodeSkeletonItemProps = {
  showAnalyzingOverlay?: boolean;
};

export function SavedCodeSkeletonItem({
  showAnalyzingOverlay = false,
}: SavedCodeSkeletonItemProps) {
  const { theme } = useAppTheme();
  const { t } = useI18n();
  const opacity = useRef(new Animated.Value(0.42)).current;
  const overlayReveal = useRef(new Animated.Value(0)).current;
  const textReveal = useRef(new Animated.Value(0)).current;
  const supportsBlur = isIos || isWeb;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 780,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.42,
          duration: 780,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => {
      animation.stop();
    };
  }, [opacity]);

  useEffect(() => {
    if (!showAnalyzingOverlay) {
      overlayReveal.setValue(0);
      textReveal.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(overlayReveal, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.timing(textReveal, {
        toValue: 1,
        duration: 360,
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayReveal, showAnalyzingOverlay, textReveal]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          marginBottom: theme.spacing.sm,
          overflow: 'hidden',
          position: 'relative',
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: theme.spacing.sm,
          gap: theme.spacing.sm,
        },
        block: {
          height: 12,
          borderRadius: theme.radius.sm,
          backgroundColor: theme.colors.backdrop,
        },
        label: {
          width: '56%',
          height: 14,
        },
        type: {
          width: 64,
          height: 16,
        },
        category: {
          width: 110,
        },
        data: {
          width: '78%',
        },
        analyzingOverlay: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: theme.radius.lg,
          overflow: 'hidden',
        },
        analyzingBlurLayer: {
          ...StyleSheet.absoluteFillObject,
        },
        analyzingFallbackLayer: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: 'rgba(14,14,14,0.06)',
        },
        analyzingEdge: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: 'transparent',
        },
        analyzingContent: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.md,
        },
        analyzingTitle: {
          color: theme.colors.textPrimary,
          fontSize: theme.typography.labelMD.fontSize,
          fontWeight: '700',
          lineHeight: theme.typography.labelMD.lineHeight,
          letterSpacing: 0.25,
          textAlign: 'center',
          textShadowColor: 'rgba(0,0,0,0.14)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 1.5,
        },
      }),
    [theme],
  );

  return (
    <View style={styles.card}>
      <Animated.View style={{ opacity }}>
        <View style={styles.row}>
          <View style={[styles.block, styles.label]} />
          <View style={[styles.block, styles.type]} />
        </View>
        <View style={styles.row}>
          <View style={[styles.block, styles.category]} />
          <View style={[styles.block, styles.data]} />
        </View>
      </Animated.View>

      {showAnalyzingOverlay ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.analyzingOverlay,
            {
              opacity: overlayReveal,
              transform: [
                {
                  scale: overlayReveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {supportsBlur ? (
            <BlurView intensity={16} tint="default" style={styles.analyzingBlurLayer} />
          ) : (
            <View style={styles.analyzingFallbackLayer} />
          )}
          <View style={styles.analyzingEdge} />
          <Animated.View
            style={[
              styles.analyzingContent,
              {
                opacity: textReveal,
                transform: [
                  {
                    translateY: textReveal.interpolate({
                      inputRange: [0, 1],
                      outputRange: [4, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.analyzingTitle}>{t('qrManager.galleryAnalyzingImage')}</Text>
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}
