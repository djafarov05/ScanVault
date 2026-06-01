import { useEffect, useRef } from 'react';
import { Animated, AppState } from 'react-native';
import { isNative } from '@/shared/utils/Platform';

export function useQrCodeManagerImportAnimation(isImportingFromGallery: boolean) {
  const galleryImportAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(galleryImportAnim, {
      toValue: isImportingFromGallery ? 1 : 0,
      duration: isImportingFromGallery ? 180 : 220,
      useNativeDriver: isNative,
    }).start();
  }, [galleryImportAnim, isImportingFromGallery]);

  useEffect(() => {
    let lastAppState = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const isReturningToApp =
        nextAppState === 'active' && (lastAppState === 'inactive' || lastAppState === 'background');
      lastAppState = nextAppState;
      if (isReturningToApp) {
        galleryImportAnim.stopAnimation();
        galleryImportAnim.setValue(isImportingFromGallery ? 1 : 0);
      }
    });
    return () => subscription.remove();
  }, [galleryImportAnim, isImportingFromGallery]);

  return galleryImportAnim;
}
