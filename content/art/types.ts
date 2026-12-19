// content/art/types.ts
//
// Image prompts for every story. These files are not bundled in the app;
// they feed `npm run stories:docs` (the Word docs and prompt sheets) and
// `npm run stories:check` (which flags art a story uses but has no prompt for).

export const STANDARD_EXPRESSIONS = ['normal', 'happy', 'sad', 'angry', 'confused', 'shocked'] as const;
export type StandardExpression = (typeof STANDARD_EXPRESSIONS)[number];

export const EXPRESSION_PROMPTS: Record<StandardExpression, string> = {
  normal: 'neutral, composed expression, relaxed mouth, looking at the viewer',
  happy: 'warm genuine smile, eyes slightly crinkled, looking at the viewer',
  sad: 'sad expression, downcast eyes, slight frown, eyes glistening',
  angry: 'angry expression, furrowed brows, tight jaw, intense stare',
  confused: 'confused expression, one eyebrow raised, head slightly tilted',
  shocked: 'shocked expression, wide eyes, eyebrows raised, lips parted',
};

export interface CharacterArt {
  /** Who they are physically. Keep it identical across all expressions. */
  look: string;
  /** Extra expressions beyond the standard six, e.g. { haunting: '...' }. */
  extraExpressions?: Record<string, string>;
  /** Replace the standard expression wording (e.g. for a non-human character). */
  expressionOverrides?: Record<string, string>;
}

export interface ArtManifest {
  storyId: string;
  /** Appended to every background prompt so the set looks like one story. */
  backgroundStyle: string;
  /** Appended to every face-card prompt. */
  characterStyle: string;
  /** Things to keep out of every image. */
  negative: string;
  /** Background key -> what the scene shows. */
  backgrounds: Record<string, string>;
  /** Character art folder -> description. */
  characters: Record<string, CharacterArt>;
}

export const IMAGE_SPECS = {
  background: { width: 1080, height: 1920, ratio: '9:16', format: 'PNG or JPG' },
  face: { width: 1024, height: 1024, ratio: '1:1', format: 'PNG' },
};

export const FACE_FRAMING =
  'head and shoulders portrait, face centred in the middle of the frame with space around the head ' +
  '(the app crops it to a circle), plain softly lit dark backdrop';

export const BACKGROUND_FRAMING =
  'vertical 9:16 phone-screen composition, no text, no logos, no watermark, ' +
  'keep the bottom third darker and less busy so dialogue text stays readable';

export function backgroundPrompt(art: ArtManifest, key: string): string {
  return `${art.backgrounds[key]}. ${BACKGROUND_FRAMING}. ${art.backgroundStyle}`;
}

export function facePrompt(art: ArtManifest, characterId: string, expression: string): string {
  const c = art.characters[characterId];
  const expr =
    c.expressionOverrides?.[expression] ??
    c.extraExpressions?.[expression] ??
    (EXPRESSION_PROMPTS as Record<string, string>)[expression] ??
    `${expression} expression`;
  return `${c.look}, ${expr}. ${FACE_FRAMING}. ${art.characterStyle}`;
}
