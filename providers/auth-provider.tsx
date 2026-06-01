import createContextHook from '@nkzw/create-context-hook';

import { useAuthProviderValue } from '@/providers/auth-provider/hooks/useAuthProviderValue';

export const [AuthProvider, useAuth] = createContextHook(useAuthProviderValue);
