import * as Crypto from 'expo-crypto';

const fallbackRandom = (): string => {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${randomPart}`;
};

export const createClientId = (): string => {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  if (typeof Crypto.randomUUID === 'function') {
    return Crypto.randomUUID();
  }

  return fallbackRandom();
};
