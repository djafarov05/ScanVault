import { useEffect } from 'react';
import { useRootNavigationState, useRouter } from 'expo-router';
import {
  resolveRouteGuardDecision,
  type RouteGuardInput,
  type RouteGuardDecision,
} from '@/shared/navigation/RouteGuard';

export const useRouteGuard = (input: RouteGuardInput): RouteGuardDecision => {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const isRootNavigationReady = Boolean(rootNavigationState?.key);
  const decision = resolveRouteGuardDecision(input);

  useEffect(() => {
    if (decision.action !== 'redirect' || !isRootNavigationReady) {
      return;
    }
    router.replace(decision.to);
  }, [decision, isRootNavigationReady, router]);

  return decision;
};
