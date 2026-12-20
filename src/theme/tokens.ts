// src/theme/tokens.ts
// Spacing, corner radius and type sizes shared by every screen.

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;

export const type = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: '800' as const, letterSpacing: -0.4 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.2 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  reading: { fontSize: 17, lineHeight: 27, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 19, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.4 },
} as const;

/** Every tappable thing is at least this tall (Apple's 44pt guideline). */
export const HIT = 44;

/**
 * iOS lets people make text much bigger. We honour that up to 1.3x, which
 * keeps the larger sizes readable without text spilling out of buttons.
 */
export const MAX_FONT_SCALE = 1.3;
