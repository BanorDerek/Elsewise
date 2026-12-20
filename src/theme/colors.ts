// src/theme/colors.ts
//
// Two themes built for reading. Body text is near-white on deep ink (or
// near-black on paper) and every text colour meets WCAG AA against the
// surfaces it sits on. One warm accent (amber) marks anything you can tap;
// gems are always sky blue so they never get confused with buttons.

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

  /** Buttons, links, selected tabs. */
  accent: string;
  accentSoft: string;
  /** Text and icons drawn on top of `accent`. */
  onAccent: string;

  free: string;
  freeSoft: string;
  /** Gems. */
  premium: string;
  premiumSoft: string;
  subscription: string;
  subscriptionSoft: string;
  live: string;
  liveSoft: string;

  danger: string;
  dangerSoft: string;
  success: string;

  /** Dark glass behind text that sits on top of artwork. */
  scrim: string;
  scrimStrong: string;
}

export const darkTheme: ThemeColors = {
  background: '#0B0F14',
  surface: '#141A21',
  surfaceElevated: '#1D252E',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.18)',

  textPrimary: '#F3F5F7',
  textSecondary: '#B6BFC9',
  textMuted: '#8792A0',

  accent: '#FFB547',
  accentSoft: 'rgba(255, 181, 71, 0.14)',
  onAccent: '#1B1306',

  free: '#3DD68C',
  freeSoft: 'rgba(61, 214, 140, 0.14)',
  premium: '#5CC8FF',
  premiumSoft: 'rgba(92, 200, 255, 0.14)',
  subscription: '#2DD4BF',
  subscriptionSoft: 'rgba(45, 212, 191, 0.14)',
  live: '#FF6B6B',
  liveSoft: 'rgba(255, 107, 107, 0.14)',

  danger: '#FF6B6B',
  dangerSoft: 'rgba(255, 107, 107, 0.14)',
  success: '#3DD68C',

  scrim: 'rgba(11, 15, 20, 0.55)',
  scrimStrong: 'rgba(11, 15, 20, 0.88)',
};

export const lightTheme: ThemeColors = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceElevated: '#EBEEF2',
  border: 'rgba(15, 23, 42, 0.08)',
  borderStrong: 'rgba(15, 23, 42, 0.18)',

  textPrimary: '#10151B',
  textSecondary: '#454F5B',
  textMuted: '#67717D',

  accent: '#B86500',
  accentSoft: 'rgba(184, 101, 0, 0.10)',
  onAccent: '#FFFFFF',

  free: '#0E8A5C',
  freeSoft: 'rgba(14, 138, 92, 0.10)',
  premium: '#0874B0',
  premiumSoft: 'rgba(8, 116, 176, 0.10)',
  subscription: '#0E8C82',
  subscriptionSoft: 'rgba(14, 140, 130, 0.10)',
  live: '#D13F3F',
  liveSoft: 'rgba(209, 63, 63, 0.10)',

  danger: '#D13F3F',
  dangerSoft: 'rgba(209, 63, 63, 0.10)',
  success: '#0E8A5C',

  // Text over artwork stays light-on-dark in both themes, so it's always readable.
  scrim: 'rgba(11, 15, 20, 0.50)',
  scrimStrong: 'rgba(11, 15, 20, 0.86)',
};

export const colors: ThemeColors = darkTheme;

export function getTheme(mode: ThemeMode): ThemeColors {
  return mode === 'light' ? lightTheme : darkTheme;
}

/** Fixed colours for text drawn over artwork (always light). */
export const onArt = {
  title: '#FFFFFF',
  body: 'rgba(255, 255, 255, 0.86)',
  muted: 'rgba(255, 255, 255, 0.66)',
};
