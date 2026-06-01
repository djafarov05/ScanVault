import type { Session, User as SupabaseUser } from '@supabase/supabase-js';

export type AuthError = {
  message: string;
};

export type AuthActionResult = {
  error: AuthError | null;
  needsEmailConfirmation?: boolean;
  session?: Session | null;
};

export type DeleteAccountResult = {
  error: AuthError | null;
  status: 'deleted' | 'already_deleted' | null;
};

export type ResendConfirmationResult = {
  error: AuthError | null;
  remainingSeconds: number;
};

export type PendingOtpFlow = 'signup' | 'signin' | 'recovery';

export type AuthContextType = {
  user: SupabaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<{ error: AuthError | null }>;
  deleteAccount: () => Promise<DeleteAccountResult>;
  refreshSession: () => Promise<void>;
  verifyEmailOtp: (
    email: string,
    token: string,
    verificationType?: 'signup' | 'email',
  ) => Promise<AuthActionResult>;
  resendConfirmationCode: () => Promise<ResendConfirmationResult>;
  resendCooldown: number;
  pendingEmailForConfirmation: string | null;
  pendingOtpFlow: PendingOtpFlow | null;
  clearPendingEmail: () => void;
  isAuthenticated: boolean;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  verifyRecoveryOtp: (email: string, token: string) => Promise<AuthActionResult>;
  setNewPassword: (newPassword: string) => Promise<{ error: AuthError | null }>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ error: AuthError | null }>;
  passwordRecoveryVerified: boolean;
  markPasswordRecoveryVerified: () => void;
};
