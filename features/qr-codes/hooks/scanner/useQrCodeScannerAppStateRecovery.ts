import { useEffect, type RefObject } from 'react';
import { Animated, AppState } from 'react-native';

type AppStateRecoveryOptions = {
  capturedImportPreviewUri: string | null;
  frameWarningAnim: Animated.Value;
  importPreviewAnim: Animated.Value;
  isFrameWarningVisible: boolean;
  isImportCapturing: boolean;
  isMultipleWarningVisible: boolean;
  isScreenMountedRef: RefObject<boolean>;
  multipleWarningAnim: Animated.Value;
  saveFormAnim: Animated.Value;
  scanned: boolean;
  scannerExitAnim: Animated.Value;
  navigateToQrManager: () => void;
  setIsImportCapturing: (value: boolean) => void;
};

export function useQrCodeScannerAppStateRecovery({
  capturedImportPreviewUri,
  frameWarningAnim,
  importPreviewAnim,
  isFrameWarningVisible,
  isImportCapturing,
  isMultipleWarningVisible,
  isScreenMountedRef,
  multipleWarningAnim,
  navigateToQrManager,
  saveFormAnim,
  scanned,
  scannerExitAnim,
  setIsImportCapturing,
}: AppStateRecoveryOptions) {
  useEffect(() => {
    let lastAppState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const isReturningToApp =
        nextAppState === 'active' && (lastAppState === 'inactive' || lastAppState === 'background');
      lastAppState = nextAppState;
      if (!isReturningToApp) {
        return;
      }

      frameWarningAnim.stopAnimation();
      multipleWarningAnim.stopAnimation();
      saveFormAnim.stopAnimation();
      importPreviewAnim.stopAnimation();
      scannerExitAnim.stopAnimation();
      frameWarningAnim.setValue(isFrameWarningVisible ? 1 : 0);
      multipleWarningAnim.setValue(isMultipleWarningVisible ? 1 : 0);
      saveFormAnim.setValue(scanned ? 1 : 0);

      if (isImportCapturing && capturedImportPreviewUri) {
        importPreviewAnim.setValue(1);
        scannerExitAnim.setValue(0);
        if (isScreenMountedRef.current) {
          setIsImportCapturing(false);
        }
        navigateToQrManager();
        return;
      }

      importPreviewAnim.setValue(0);
      scannerExitAnim.setValue(1);
    });

    return () => {
      subscription.remove();
    };
  }, [
    capturedImportPreviewUri,
    frameWarningAnim,
    importPreviewAnim,
    isFrameWarningVisible,
    isImportCapturing,
    isMultipleWarningVisible,
    isScreenMountedRef,
    multipleWarningAnim,
    navigateToQrManager,
    saveFormAnim,
    scanned,
    scannerExitAnim,
    setIsImportCapturing,
  ]);
}
