import { useCallback, useRef } from 'react';
import { Animated } from 'react-native';
import { isNative } from '@/shared/utils/Platform';

export function useQrCodeScannerImportAnimations() {
  const importPreviewAnim = useRef(new Animated.Value(0)).current;
  const scannerExitAnim = useRef(new Animated.Value(1)).current;

  const resetImportAnimations = useCallback(() => {
    importPreviewAnim.setValue(0);
    scannerExitAnim.setValue(1);
  }, [importPreviewAnim, scannerExitAnim]);

  const animateImportPreviewIn = useCallback(() => {
    importPreviewAnim.setValue(0);
    Animated.timing(importPreviewAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: isNative,
    }).start();
  }, [importPreviewAnim]);

  const animateScannerExit = useCallback(
    () =>
      new Promise<void>((resolve) => {
        let didResolve = false;
        let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
        const finish = () => {
          if (didResolve) {
            return;
          }
          didResolve = true;
          if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = null;
          }
          scannerExitAnim.stopAnimation();
          scannerExitAnim.setValue(0);
          resolve();
        };

        fallbackTimer = setTimeout(finish, 520);
        Animated.timing(scannerExitAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: isNative,
        }).start(finish);
      }),
    [scannerExitAnim],
  );

  return {
    animateImportPreviewIn,
    animateScannerExit,
    importPreviewAnim,
    resetImportAnimations,
    scannerExitAnim,
  };
}
