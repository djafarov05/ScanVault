import { useCallback, useEffect } from 'react';
import { LayoutAnimation, UIManager } from 'react-native';
import { isAndroid } from '@/shared/utils/Platform';

export function useQrCodeManagerLayoutAnimation() {
  useEffect(() => {
    const runtimeFlags = globalThis as { nativeFabricUIManager?: unknown; RN$Bridgeless?: boolean };
    const isNewArchitecture =
      runtimeFlags.nativeFabricUIManager != null || runtimeFlags.RN$Bridgeless === true;
    if (
      isAndroid &&
      !isNewArchitecture &&
      typeof UIManager.setLayoutAnimationEnabledExperimental === 'function'
    ) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  return useCallback(() => {
    if (!isAndroid) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
  }, []);
}
