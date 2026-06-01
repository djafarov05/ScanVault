import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { isNative } from '@/shared/utils/Platform';

export function useQrCodeScannerSaveFormAnimation(scanned: boolean) {
  const saveFormAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (scanned) {
      saveFormAnim.setValue(0);
      Animated.timing(saveFormAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: isNative,
      }).start();
      return;
    }

    saveFormAnim.setValue(0);
  }, [saveFormAnim, scanned]);

  return saveFormAnim;
}
