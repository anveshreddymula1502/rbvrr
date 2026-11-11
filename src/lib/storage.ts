import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Small key-value store for app preferences: the phone's secure storage, or the browser's
// localStorage on web (SecureStore does not exist there). Failures are ignored, because
// a lost preference must never break the app.

export async function getItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function setItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch {
    // ignore
  }
}
