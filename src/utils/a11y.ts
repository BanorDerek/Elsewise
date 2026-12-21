// src/utils/a11y.ts — simple alt text for screen readers (VoiceOver, TalkBack).

/** "suya_shop_night" → "Suya shop night". Background ids are written to read well. */
export function sceneAlt(backgroundId: string): string {
  const words = backgroundId.replace(/[_-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Scene';
}

const EXPRESSION_WORDS: Record<string, string> = {
  happy: 'smiling',
  sad: 'looking sad',
  angry: 'looking angry',
  confused: 'looking confused',
  shocked: 'looking shocked',
};

/** "Picture of Ada, smiling" */
export function characterAlt(name: string, expression?: string): string {
  const word = expression ? EXPRESSION_WORDS[expression] : undefined;
  return `Picture of ${name}${word ? `, ${word}` : ''}`;
}
