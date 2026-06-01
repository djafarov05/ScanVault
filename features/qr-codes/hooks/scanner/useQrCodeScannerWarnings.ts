import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Animated } from 'react-native';
import { isNative } from '@/shared/utils/Platform';

const FRAME_WARNING_DURATION_MS = 2200;
const MULTIPLE_WARNING_DURATION_MS = 2600;

const animateWarning = (target: Animated.Value, isVisible: boolean) => {
  Animated.timing(target, {
    toValue: isVisible ? 1 : 0,
    duration: isVisible ? 180 : 220,
    useNativeDriver: isNative,
  }).start();
};

const clearWarningTimer = (timerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
  if (timerRef.current) {
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }
};

export function useQrCodeScannerWarnings() {
  const [isFrameWarningVisible, setIsFrameWarningVisible] = useState(false);
  const [isMultipleWarningVisible, setIsMultipleWarningVisible] = useState(false);
  const frameWarningAnim = useRef(new Animated.Value(0)).current;
  const multipleWarningAnim = useRef(new Animated.Value(0)).current;
  const frameWarningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const multipleWarningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideScanWarnings = useCallback(() => {
    clearWarningTimer(frameWarningTimerRef);
    clearWarningTimer(multipleWarningTimerRef);
    setIsFrameWarningVisible(false);
    setIsMultipleWarningVisible(false);
    animateWarning(frameWarningAnim, false);
    animateWarning(multipleWarningAnim, false);
  }, [frameWarningAnim, multipleWarningAnim]);

  const showFrameWarning = useCallback(() => {
    setIsFrameWarningVisible((isVisible) => {
      if (!isVisible) {
        animateWarning(frameWarningAnim, true);
      }
      return true;
    });

    clearWarningTimer(frameWarningTimerRef);
    frameWarningTimerRef.current = setTimeout(() => {
      setIsFrameWarningVisible(false);
      animateWarning(frameWarningAnim, false);
      frameWarningTimerRef.current = null;
    }, FRAME_WARNING_DURATION_MS);
  }, [frameWarningAnim]);

  const showMultipleWarning = useCallback(() => {
    setIsMultipleWarningVisible((isVisible) => {
      if (!isVisible) {
        animateWarning(multipleWarningAnim, true);
      }
      return true;
    });

    clearWarningTimer(multipleWarningTimerRef);
    multipleWarningTimerRef.current = setTimeout(() => {
      setIsMultipleWarningVisible(false);
      animateWarning(multipleWarningAnim, false);
      multipleWarningTimerRef.current = null;
    }, MULTIPLE_WARNING_DURATION_MS);
  }, [multipleWarningAnim]);

  useEffect(() => {
    return () => {
      clearWarningTimer(frameWarningTimerRef);
      clearWarningTimer(multipleWarningTimerRef);
    };
  }, []);

  return {
    frameWarningAnim,
    hideScanWarnings,
    isFrameWarningVisible,
    isMultipleWarningVisible,
    multipleWarningAnim,
    showFrameWarning,
    showMultipleWarning,
  };
}
