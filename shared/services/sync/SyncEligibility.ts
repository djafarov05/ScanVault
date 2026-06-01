import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';
import type { SyncEligibility } from '@/shared/services/sync/types';

type SyncEligibilityInput = {
  isInitialized: boolean;
  appMode: AppMode;
  isSignedIn: boolean;
  isNetworkAvailable: boolean;
};

export const computeSyncEligibility = (input: SyncEligibilityInput): SyncEligibility => {
  if (!input.isInitialized) {
    return { canSync: false, reason: 'not_initialized' };
  }

  if (input.appMode !== APP_MODES.online) {
    return { canSync: false, reason: 'mode_offline' };
  }

  if (!input.isSignedIn) {
    return { canSync: false, reason: 'auth_missing' };
  }

  if (!input.isNetworkAvailable) {
    return { canSync: false, reason: 'network_unavailable' };
  }

  return { canSync: true, reason: null };
};
