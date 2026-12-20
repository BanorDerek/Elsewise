// src/theme/storyColors.ts
//
// Colours that belong to a story rather than to the app:
// - choice buttons take the story's own colour (deep red for Blood of the
//   Orísà, cyan-teal for Neon Lagoon, …), darkened until white text on them
//   passes WCAG AA
// - every character gets a name-ribbon colour of their own

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

function luminance([r, g, b]: RGB): number {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(hexToRgb(a));
  const lb = luminance(hexToRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function toHsl([r, g, b]: RGB): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  return [h / 6, sat, l];
}

function fromHsl([h, sat, l]: [number, number, number]): RGB {
  if (sat === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
  const p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Brighter, keeping the colour rich rather than washing it out. */
function brighten(hex: string, step: number): string {
  const [h, sat, l] = toHsl(hexToRgb(hex));
  return rgbToHex(fromHsl([h, Math.min(1, sat + 0.02), Math.min(0.9, l + step)]));
}

export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  return rgbToHex([r + (t - r) * p, g + (t - g) * p, b + (t - b) * p]);
}

/**
 * Bring a colour to a lively but readable shade for white text: darken it if
 * white text wouldn't read on it, lighten it if it's so dark it looks muddy.
 */
export function readableOnWhiteText(hex: string, min = 4.6, max = 6.2): string {
  let c = hex;
  for (let i = 0; i < 20 && contrast(c, '#FFFFFF') < min; i++) c = shade(c, -0.08);
  for (let i = 0; i < 20 && contrast(c, '#FFFFFF') > max; i++) {
    const next = brighten(c, 0.03);
    if (contrast(next, '#FFFFFF') < min) break;
    c = next;
  }
  return c;
}

export interface ChoicePalette {
  fill: string;
  edge: string;
  text: string;
  glow: string;
}

const DEFAULT_CHOICE = '#0E7490';

/** The choice-button colours for a story, from its own primary colour. */
export function choicePalette(primary?: string): ChoicePalette {
  const fill = readableOnWhiteText(primary ?? DEFAULT_CHOICE);
  return { fill, edge: shade(fill, -0.38), text: '#FFFFFF', glow: shade(fill, 0.25) };
}

export const PREMIUM_CHOICE = {
  from: '#FFD36E',
  to: '#F0A81C',
  edge: '#A86A00',
  text: '#2A1B00',
};

// Warm, saturated, never purple. Each passes AA with white text.
const RIBBONS = ['#C2410C', '#0F766E', '#1D4ED8', '#BE123C', '#047857', '#B45309', '#0369A1', '#9F1239', '#4D7C0F', '#A16207'];

function hueOf(hex: string): number {
  return toHsl(hexToRgb(hex))[0] * 360;
}

/**
 * A stable ribbon colour for a character. Pass the story's own colour as
 * `avoid` so other characters never look like the one you're playing.
 */
export function characterColor(id: string, avoid?: string): string {
  let h = 7;
  for (let i = 0; i < id.length; i++) h = (h * 33 + id.charCodeAt(i)) >>> 0;
  for (let k = 0; k < RIBBONS.length; k++) {
    const c = RIBBONS[(h + k) % RIBBONS.length];
    if (!avoid) return c;
    const d = Math.abs(hueOf(c) - hueOf(avoid));
    if (Math.min(d, 360 - d) > 40) return c;
  }
  return RIBBONS[h % RIBBONS.length];
}
