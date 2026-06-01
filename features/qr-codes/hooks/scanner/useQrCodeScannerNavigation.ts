import { useCallback, useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { ROUTES } from '@/shared/constants/Routes';

export function useQrCodeScannerNavigation(hideScanWarnings: () => void) {
  const isNavigatingAwayRef = useRef(false);
  const hasCompletedNavigationRef = useRef(false);
  const navigationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isNavigatingAwayRef.current = false;
    hasCompletedNavigationRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      if (navigationTimerRef.current) {
        clearTimeout(navigationTimerRef.current);
      }
    };
  }, []);

  const completeNavigateToQrManager = useCallback((animatedCodeIds?: string[]) => {
    if (hasCompletedNavigationRef.current) {
      return;
    }
    hasCompletedNavigationRef.current = true;

    if (navigationTimerRef.current) {
      clearTimeout(navigationTimerRef.current);
      navigationTimerRef.current = null;
    }

    if (router.canGoBack()) {
      router.back();
      return;
    }

    if (Array.isArray(animatedCodeIds) && animatedCodeIds.length > 0) {
      router.replace({
        pathname: ROUTES.tabsQrManager,
        params: {
          animateCodeIds: animatedCodeIds.join(','),
          animationToken: `${Date.now()}`,
        },
      });
      return;
    }

    router.replace(ROUTES.tabsQrManager);
  }, []);

  const navigateToQrManager = useCallback(
    (animatedCodeIds?: string[]) => {
      if (isNavigatingAwayRef.current) {
        return;
      }
      isNavigatingAwayRef.current = true;
      hideScanWarnings();
      completeNavigateToQrManager(animatedCodeIds);
    },
    [completeNavigateToQrManager, hideScanWarnings],
  );

  return {
    navigateToQrManager,
  };
}
