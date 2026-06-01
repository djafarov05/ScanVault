import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Database } from '@/supabase/database.types';
import { supabaseAnonKey, supabaseFunctionsUrl, supabaseUrl } from '@/supabase/config';
import { SUPABASE_AUTH_STORAGE_KEY } from '@/shared/constants/Storage';

const asyncStorageAdapter = {
  getItem: async (key: string) => {
    const value = await AsyncStorage.getItem(key);
    return value;
  },
  setItem: async (key: string, value: string) => {
    await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    await AsyncStorage.removeItem(key);
  },
};

const authOptions = {
  storage: asyncStorageAdapter,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: false,
};

export const supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    ...authOptions,
    storageKey: SUPABASE_AUTH_STORAGE_KEY,
  },
  functions: {
    url: supabaseFunctionsUrl,
  },
} as any);
