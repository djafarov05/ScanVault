import type { Dispatch, SetStateAction } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';

import type { PendingOtpFlow } from '@/features/auth/types/AuthProvider';

export type AuthProviderStateSetters = {
  setUser: Dispatch<SetStateAction<SupabaseUser | null>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setPendingEmailForConfirmation: Dispatch<SetStateAction<string | null>>;
  setPendingOtpFlow: Dispatch<SetStateAction<PendingOtpFlow | null>>;
  setResendCooldown: Dispatch<SetStateAction<number>>;
  setPasswordRecoveryVerified: Dispatch<SetStateAction<boolean>>;
};

export type ClearLocalAuthState = () => Promise<void>;
