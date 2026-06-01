import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Text, TouchableOpacity, Animated } from 'react-native';
import { X, AlertCircle, CheckCircle } from 'lucide-react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/components/ErrorToast.styles';
import type { ErrorToastProps } from '@/shared/types/ErrorToast';
import { TOAST_STATUSES } from '@/shared/constants/Toast';
import { isAndroid, isNative } from '@/shared/utils/Platform';

const SHOULD_USE_NATIVE_DRIVER = isNative;

export function ErrorToast({
  message,
  onDismiss,
  visible,
  type = TOAST_STATUSES.error,
}: ErrorToastProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isLightSurfaceTheme = theme.blur.surfaceTint === 'light';
  const toastBlurIntensity = isAndroid ? 146 : 114;
  const toastScrimOpacity = isLightSurfaceTheme ? 0.14 : 0.44;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: SHOULD_USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: SHOULD_USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onDismiss();
    });
  }, [onDismiss, opacityAnim, slideAnim]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: SHOULD_USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: SHOULD_USE_NATIVE_DRIVER,
      }),
    ]).start();

    const timer = setTimeout(() => {
      hideToast();
    }, 2500);

    return () => clearTimeout(timer);
  }, [hideToast, opacityAnim, slideAnim, visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <GlassSurface
        style={[styles.content, type === TOAST_STATUSES.success && styles.contentSuccess]}
        intensity={toastBlurIntensity}
        scrimOpacity={toastScrimOpacity}
      >
        {type === TOAST_STATUSES.error ? (
          <AlertCircle size={20} color={theme.colors.danger} style={styles.modalIcon} />
        ) : (
          <CheckCircle size={20} color={theme.colors.success} style={styles.modalIcon} />
        )}
        <Text style={styles.message}>{message}</Text>
        <TouchableOpacity style={styles.closeButton} onPress={hideToast}>
          <X size={16} color={theme.colors.iconSecondary} style={styles.modalIcon} />
        </TouchableOpacity>
      </GlassSurface>
    </Animated.View>
  );
}
