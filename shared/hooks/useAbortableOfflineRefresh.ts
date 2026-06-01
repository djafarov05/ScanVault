import { useCallback } from 'react';
import { APP_MODES, type AppMode } from '@/shared/constants/AppMode';

type RefreshWork = () => Promise<void> | void;

type RunRefreshOptions = {
  useRemote: boolean;
  beforeRefresh?: RefreshWork;
  localRefresh: RefreshWork;
  remoteRefresh: RefreshWork;
};

type UseAbortableOfflineRefreshOptions = {
  appMode: AppMode;
  isSignedIn: boolean;
  isNetworkAvailable: boolean;
  isRefreshing: boolean;
  setIsRefreshing: (isRefreshing: boolean) => void;
};

export const useAbortableOfflineRefresh = ({
  appMode,
  isSignedIn,
  isNetworkAvailable,
  isRefreshing,
  setIsRefreshing,
}: UseAbortableOfflineRefreshOptions) => {
  const canRunRemoteRefresh = appMode === APP_MODES.online && isSignedIn && isNetworkAvailable;

  const runRefresh = useCallback(
    async ({ useRemote, beforeRefresh, localRefresh, remoteRefresh }: RunRefreshOptions) => {
      if (isRefreshing) {
        return;
      }

      beforeRefresh?.();
      setIsRefreshing(true);

      try {
        if (useRemote) {
          if (!canRunRemoteRefresh) {
            return;
          }

          await remoteRefresh();
          return;
        }

        await localRefresh();
      } finally {
        setIsRefreshing(false);
      }
    },
    [canRunRemoteRefresh, isRefreshing, setIsRefreshing],
  );

  return { canRunRemoteRefresh, runRefresh };
};
