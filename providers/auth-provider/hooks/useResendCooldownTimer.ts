import { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export const useResendCooldownTimer = (
  resendCooldown: number,
  setResendCooldown: Dispatch<SetStateAction<number>>,
) => {
  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }
    const interval = setInterval(() => {
      setResendCooldown((current) => {
        if (current <= 1) {
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [resendCooldown, setResendCooldown]);
};
