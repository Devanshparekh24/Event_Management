import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { StateStorage } from 'zustand/middleware';

const memoryFallback = new Map<string, string>();

/**
 * SSR-safe storage adapter wrapping AsyncStorage on native/browser web
 * and falling back to an in-memory map during server rendering.
 */
export const appStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      return memoryFallback.get(name) ?? null;
    }
    return AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      memoryFallback.set(name, value);
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      memoryFallback.delete(name);
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};
