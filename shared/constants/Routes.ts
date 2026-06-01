export const ROUTES = {
  root: '/',
  onboarding: '/onboarding',
  onboardingLanguage: '/onboarding-language',
  signIn: '/signin',
  emailOtp: '/email-otp',
  forgotPassword: '/forgot-password',
  newPassword: '/new-password',
  changePassword: '/change-password',
  tabsQrManager: '/(tabs)/qr-manager',
  scanner: '/scanner',
  codeDisplay: '/code-display',
} as const;

export const STACK_ROUTE_NAMES = {
  onboarding: '(onboarding)/onboarding',
  onboardingLanguage: '(onboarding)/onboarding-language',
  signIn: '(auth)/signin',
  emailOtp: '(auth)/email-otp',
  forgotPassword: '(auth)/forgot-password',
  newPassword: '(auth)/new-password',
  changePassword: '(auth)/change-password',
  authCallback: 'auth/callback',
  tabs: '(tabs)',
  scanner: '(codes)/scanner',
  codeDisplay: '(codes)/code-display',
} as const;

export const TAB_ROUTE_NAMES = {
  qrManager: 'qr-manager',
  settings: 'settings',
} as const;
