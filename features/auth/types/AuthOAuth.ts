import type { Session } from '@supabase/supabase-js';

export type OAuthSignInResult = {
  error: string | null;
  session: Session | null;
  cancelled: boolean;
  redirected?: boolean;
};
