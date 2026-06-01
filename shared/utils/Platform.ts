import { Platform } from 'react-native';
import type { ModalProps } from 'react-native';

export const platformOS = Platform.OS;

export const isIos = platformOS === 'ios';
export const isAndroid = platformOS === 'android';
export const isWeb = platformOS === 'web';
export const isNative = !isWeb;

export const androidOptimizedModalAnimationType: ModalProps['animationType'] = isAndroid
  ? 'none'
  : 'fade';

export const androidOptimizedModalWindowProps: Partial<ModalProps> = {};
