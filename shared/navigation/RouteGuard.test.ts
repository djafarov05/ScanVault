import { APP_MODES } from '@/shared/constants/AppMode';
import { ROUTES } from '@/shared/constants/Routes';
import { resolveRouteGuardDecision } from '@/shared/navigation/RouteGuard';

declare const test: (name: string, fn: () => void) => void;

const assertEqual = <T>(actual: T, expected: T) => {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
};

const baseInput = {
  appLoading: false,
  authLoading: false,
  onboardingComplete: true,
  appMode: APP_MODES.online,
  isAuthenticated: false,
  segments: ['(tabs)', 'home'],
  otpModeParam: undefined,
  pendingEmailForConfirmation: null,
  pendingOtpFlow: null,
  passwordRecoveryVerified: false,
};

test('online unauthenticated users are sent to sign in after onboarding', () => {
  const decision = resolveRouteGuardDecision(baseInput);

  assertEqual(decision.action, 'redirect');
  if (decision.action === 'redirect') {
    assertEqual(decision.to, ROUTES.signIn);
  }
});

test('offline users can enter home after onboarding without auth', () => {
  const decision = resolveRouteGuardDecision({
    ...baseInput,
    appMode: APP_MODES.offline,
  });

  assertEqual(decision.action, 'allow');
});

test('online onboarding can continue through sign in before auth completes', () => {
  const decision = resolveRouteGuardDecision({
    ...baseInput,
    onboardingComplete: false,
    segments: ['(auth)', 'signin'],
  });

  assertEqual(decision.action, 'allow');
});

test('online onboarding can navigate back to previous onboarding step from sign in', () => {
  const decision = resolveRouteGuardDecision({
    ...baseInput,
    onboardingComplete: false,
    segments: ['(onboarding)', 'onboarding-language'],
  });

  assertEqual(decision.action, 'allow');
});
