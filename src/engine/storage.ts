// src/engine/storage.ts
// The engine's save adapter for the app. Tests use an in-memory one instead.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SaveStorage } from './StoryEngine';

export const asyncSaveStorage: SaveStorage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};
