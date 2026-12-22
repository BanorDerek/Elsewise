// src/services/TimedChoicesSetting.ts
//
// Whether timed choices count down. On by default; readers who don't want
// the pressure can turn it off in Settings (the choices then simply wait).

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@elsewise:timedChoices';
let cached: boolean | null = null;

export async function timedChoicesEnabled(): Promise<boolean> {
  if (cached !== null) return cached;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    cached = saved === null ? true : saved === 'true';
  } catch {
    cached = true;
  }
  return cached;
}

export async function setTimedChoicesEnabled(value: boolean) {
  cached = value;
  try {
    await AsyncStorage.setItem(KEY, String(value));
  } catch {
    // Not saved: still applies until the app closes.
  }
}
