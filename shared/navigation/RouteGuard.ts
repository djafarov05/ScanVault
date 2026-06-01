import { ROUTES } from '@/shared/constants/Routes';
import type { PendingOtpFlow } from '@/features/auth/types/AuthProvider';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import type { Href } from 'expo-router';

type RouteGuardInput = {
  appLoading: boolean;
  authLoading: boolean;
  onboardingComplete: boolean;
  appMode: AppMode;
  isAuthenticated: boolean;
  segments: string[];
  otpModeParam?: string;
  pendingEmailForConfirmation: string | null;
  pendingOtpFlow: PendingOtpFlow | null;
  passwordRecoveryVerified: boolean;
};

type RouteGuardDecision =
  | {
      action: 'defer';
    }
  | {
      action: 'allow';
    }
  | {
      action: 'redirect';
      to: Href;
    };

const ROUTE_GROUPS = {
  onboarding: '(onboarding)',
  auth: '(auth)',
  tabs: '(tabs)',
  codes: '(codes)',
} as const;

const AUTH_ROUTE_LEAVES = {
  emailOtp: 'email-otp',
  signIn: 'signin',
  forgotPassword: 'forgot-password',
  newPassword: 'new-password',
  changePassword: 'change-password',
} as const;

const getRouteGroup = (segments: string[]): string | undefined => segments[0];
const getRouteLeaf = (segments: string[]): string | undefined => segments[1];

const isOnboardingRoute = (segments: string[]): boolean =>
  getRouteGroup(segments) === ROUTE_GROUPS.onboarding;

const isEmailOtpRoute = (segments: string[]): boolean =>
  getRouteGroup(segments) === ROUTE_GROUPS.auth &&
  getRouteLeaf(segments) === AUTH_ROUTE_LEAVES.emailOtp;

const isAuthRoute = (segments: string[]): boolean => getRouteGroup(segments) === ROUTE_GROUPS.auth;

const isAuthRouteLeaf = (segments: string[], leaf: string): boolean =>
  getRouteGroup(segments) === ROUTE_GROUPS.auth && getRouteLeaf(segments) === leaf;

const isProtectedRoute = (segments: string[]): boolean => {
  const routeGroup = getRouteGroup(segments);
  return routeGroup === ROUTE_GROUPS.tabs || routeGroup === ROUTE_GROUPS.codes;
};

const resolvePostOnboardingDestination = ({
  appMode,
  isAuthenticated,
}: {
  appMode: AppMode;
  isAuthenticated: boolean;
}): Href => {
  if (appMode === APP_MODES.online && !isAuthenticated) {
    return ROUTES.signIn as Href;
  }
  return ROUTES.tabsQrManager as Href;
};

const hasPendingOtpContext = (
  pendingEmailForConfirmation: string | null,
  pendingOtpFlow: PendingOtpFlow | null,
): boolean => {
  return (
    typeof pendingEmailForConfirmation === 'string' &&
    pendingEmailForConfirmation.trim().length > 0 &&
    pendingOtpFlow !== null
  );
};

// This route-guard logic was refactored with GPT Codex-5.3 assistance (2026-05-09).
// Prompt: "Make route guards safe for onboarding, online/offline mode, password recovery, and authenticated routes without allowing invalid navigation states."
// The result was reviewed, and manually adjusted.
export const resolveRouteGuardDecision = ({
  appLoading,
  authLoading,
  onboardingComplete,
  appMode,
  isAuthenticated,
  segments,
  otpModeParam,
  pendingEmailForConfirmation,
  pendingOtpFlow,
  passwordRecoveryVerified,
}: RouteGuardInput): RouteGuardDecision => {
  if (appLoading || authLoading) {
    return { action: 'defer' };
  }

  if (!onboardingComplete) {
    if (isOnboardingRoute(segments)) {
      return { action: 'allow' };
    }
    if (appMode === APP_MODES.online && isAuthRoute(segments) && !isAuthenticated) {
      return { action: 'allow' };
    }
    return { action: 'redirect', to: ROUTES.onboarding as Href };
  }

  if (isOnboardingRoute(segments)) {
    return {
      action: 'redirect',
      to: resolvePostOnboardingDestination({ appMode, isAuthenticated }),
    };
  }

  if (isAuthRouteLeaf(segments, AUTH_ROUTE_LEAVES.newPassword)) {
    if (isAuthenticated && passwordRecoveryVerified) {
      return { action: 'allow' };
    }
    return { action: 'redirect', to: ROUTES.forgotPassword as Href };
  }

  if (isAuthRouteLeaf(segments, AUTH_ROUTE_LEAVES.changePassword)) {
    if (isAuthenticated) {
      return { action: 'allow' };
    }
    return { action: 'redirect', to: ROUTES.signIn as Href };
  }

  if (isAuthRoute(segments) && !isEmailOtpRoute(segments) && isAuthenticated) {
    return { action: 'redirect', to: ROUTES.tabsQrManager as Href };
  }

  if (isProtectedRoute(segments) && appMode === APP_MODES.online && !isAuthenticated) {
    return { action: 'redirect', to: ROUTES.signIn as Href };
  }

  if (!isEmailOtpRoute(segments)) {
    return { action: 'allow' };
  }

  if (isAuthenticated) {
    return { action: 'redirect', to: ROUTES.tabsQrManager as Href };
  }

  if (!hasPendingOtpContext(pendingEmailForConfirmation, pendingOtpFlow)) {
    return { action: 'redirect', to: ROUTES.signIn as Href };
  }

  const requestedMode = typeof otpModeParam === 'string' ? otpModeParam : '';
  const isRecoveryRoute = requestedMode === 'recovery';
  const isRecoveryFlow = pendingOtpFlow === 'recovery';

  if (isRecoveryRoute !== isRecoveryFlow) {
    return {
      action: 'redirect',
      to: isRecoveryFlow ? (`${ROUTES.emailOtp}?mode=recovery` as Href) : (ROUTES.emailOtp as Href),
    };
  }

  return { action: 'allow' };
};

export type { RouteGuardInput, RouteGuardDecision };
