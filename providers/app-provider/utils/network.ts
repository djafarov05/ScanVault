import * as Network from 'expo-network';

import { isWeb } from '@/shared/utils/Platform';

export type BrowserNetworkGlobals = {
  navigator?: {
    onLine?: boolean;
  };
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
};

export const getBrowserNetworkOnlineStatus = (): boolean | null => {
  if (!isWeb) {
    return null;
  }

  const browserGlobals = globalThis as BrowserNetworkGlobals;
  const onlineStatus = browserGlobals.navigator?.onLine;
  return typeof onlineStatus === 'boolean' ? onlineStatus : null;
};

export const isNetworkStateAvailable = (state: Network.NetworkState): boolean => {
  const browserOnlineStatus = getBrowserNetworkOnlineStatus();
  if (browserOnlineStatus !== null) {
    return browserOnlineStatus;
  }

  return (
    state.type !== Network.NetworkStateType.NONE &&
    state.type !== Network.NetworkStateType.UNKNOWN &&
    state.isConnected === true &&
    state.isInternetReachable !== false
  );
};
