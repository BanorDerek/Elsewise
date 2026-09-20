// src/theme/colors.ts

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  accent: string;
  accentSoft: string;

  free: string;
  freeSoft: string;
  premium: string;
  premiumSoft: string;
  subscription: string;
  subscriptionSoft: string;
  live: string;
  liveSoft: string;
}

export const darkTheme: ThemeColors = {
  background: '#15111C',
  surface: '#1E1A26',
  surfaceElevated: '#241E2E',
  border: 'rgba(212, 174, 122, 0.15)',
  borderStrong: 'rgba(212, 174, 122, 0.35)',

  textPrimary: '#F4E7D8',
  textSecondary: '#9B92A8',
  textMuted: '#5C5468',

  accent: '#D4AE7A',
  accentSoft: 'rgba(212, 174, 122, 0.12)',

  free: '#6FBF8B',
  freeSoft: 'rgba(111, 191, 139, 0.12)',
  premium: '#D4AE7A',
  premiumSoft: 'rgba(212, 174, 122, 0.12)',
  subscription: '#C7A8E0',
  subscriptionSoft: 'rgba(199, 168, 224, 0.12)',
  live: '#E8907A',
  liveSoft: 'rgba(232, 144, 122, 0.12)',
};

export const lightTheme: ThemeColors = {
  background: '#F8F4F0',
  surface: '#FFFFFF',
  surfaceElevated: '#F0EDE8',
  border: 'rgba(180, 160, 140, 0.20)',
  borderStrong: 'rgba(180, 160, 140, 0.40)',

  textPrimary: '#1A1520',
  textSecondary: '#6B6278',
  textMuted: '#9B92A8',

  accent: '#C9A66B',
  accentSoft: 'rgba(201, 166, 107, 0.12)',

  free: '#5A9E73',
  freeSoft: 'rgba(90, 158, 115, 0.12)',
  premium: '#C9A66B',
  premiumSoft: 'rgba(201, 166, 107, 0.12)',
  subscription: '#B892D9',
  subscriptionSoft: 'rgba(184, 146, 217, 0.12)',
  live: '#D97A62',
  liveSoft: 'rgba(217, 122, 98, 0.12)',
};

// Default to dark for backward compatibility
export const colors: ThemeColors = darkTheme;

// Helper to get theme by mode
export function getTheme(mode: ThemeMode): ThemeColors {
  return mode === 'light' ? lightTheme : darkTheme;
}