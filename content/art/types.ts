// content/art/types.ts
//
// Image prompts for every story. These files are not bundled in the app;
// they feed `npm run stories:docs` (the Word docs and prompt sheets) and
// `npm run stories:check` (which flags art a story uses but has no prompt for).

export const STANDARD_EXPRESSIONS = [
  'normal',
  'happy',
  'sad',
  'angry',
  'confused',
  'shocked',
] as const;
export type StandardExpression = (typeof STANDARD_EXPRESSIONS)[number];

// Each expression comes with a small gesture so the half-body pose tells the
// emotion too. Outfit, hair and framing stay the same as the "normal" image.
export const EXPRESSION_PROMPTS: Record<StandardExpression, string> = {
  normal:
    'neutral, composed expression, relaxed posture, arms loose at the sides, looking at the viewer',
  happy:
    'warm genuine smile, eyes slightly crinkled, open relaxed posture, looking at the viewer',
  sad: 'sad expression, downcast eyes, slight frown, shoulders dropped, one hand holding the other arm',
  angry:
    'angry expression, furrowed brows, tight jaw, arms crossed, intense stare at the viewer',
  confused:
    'confused expression, one eyebrow raised, head slightly tilted, one hand raised a little, palm up',
  shocked:
    'shocked expression, wide eyes, eyebrows raised, lips parted, one hand raised towards the chest',
};

export interface CharacterArt {
  /** Who they are physically. Keep it identical across all expressions. */
  look: string;
  /** Extra expressions beyond the standard six, e.g. { haunting: '...' }. */
  extraExpressions?: Record<string, string>;
  /** Replace the standard expression wording (e.g. for a non-human character). */
  expressionOverrides?: Record<string, string>;
  /** Replace the standard waist-up framing (e.g. for a character who isn't a person). */
  framing?: string;
  /**
   * The full look for each extra outfit: the same person (face, skin, hair)
   * in different clothes. Make these from the character's usual "normal"
   * image as the reference, so the face stays the same.
   */
  outfits?: Record<string, string>;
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
  /** Clue close-up key (items/<key>.png) -> what the object looks like. */
  items?: Record<string, string>;
}

export const IMAGE_SPECS = {
  background: {
    width: 1080,
    height: 1920,
    ratio: '9:16',
    format: 'PNG or JPG',
  },
  face: {
    width: 900,
    height: 1200,
    ratio: '3:4',
    format: 'PNG (transparent background for a standing figure)',
  },
  fullLook: {
    width: 1080,
    height: 1920,
    ratio: '9:16',
    format: 'PNG (transparent background)',
  },
  item: { width: 1200, height: 1200, ratio: '1:1', format: 'PNG or JPG' },
};

export const FACE_FRAMING =
  'vertical 3:4 image, one person shown from the waist up, facing slightly towards the viewer, head in the upper third ' +
  'with space above the hair, both hands inside the frame, same outfit and hairstyle in every image, ' +
  'isolated on a plain flat light-grey studio backdrop with no props and no shadows on it, so the background is easy to remove ' +
  '(save as a transparent PNG so the character stands in the scene)';

// The wardrobe picker shows the whole outfit, head to shoes, with a calm face.
export const FULL_LOOK_FRAMING =
  'vertical 9:16 image, full-length fashion shot of one person standing, the whole body visible from the top of the head to the shoes ' +
  'with a little space above and below, facing the viewer in a confident relaxed pose, hands loosely clasped in front at the waist, ' +
  'neutral composed expression with a slight smile, the outfit clearly shown with its fabric, cut and accessories, ' +
  'isolated on a plain flat light-grey studio backdrop with no props and no shadows on it, so the background is easy to remove ' +
  '(save as a transparent PNG)';

export const BACKGROUND_FRAMING =
  'vertical 9:16 phone-screen composition, no text, no logos, no watermark, ' +
  'keep the bottom third darker and less busy so dialogue text stays readable';

// Clue close-ups fill the middle of the screen over the blurred scene.
export const ITEM_FRAMING =
  'square 1:1 image, a detailed close-up of one object in the centre, filling most of the frame, sharp focus on the object, ' +
  'softly blurred dark background, dramatic but natural light that picks out the details, no people unless described, ' +
  'no text, no logos, no watermark';

// Not the story's background style: a clue can be night CCTV or a phone screen.
export const ITEM_STYLE =
  'semi-realistic digital painting, visual novel illustration, cinematic lighting, crisp detail, consistent with the story art';

export function itemPrompt(art: ArtManifest, key: string): string {
  return `${art.items?.[key] ?? key}. ${ITEM_FRAMING}. ${ITEM_STYLE}`;
}

export function backgroundPrompt(art: ArtManifest, key: string): string {
  return `${art.backgrounds[key]}. ${BACKGROUND_FRAMING}. ${art.backgroundStyle}`;
}

/** Full-length look for the wardrobe picker. outfit 'default' (or none) = their usual clothes. */
export function fullLookPrompt(
  art: ArtManifest,
  characterId: string,
  outfit?: string,
): string {
  const base = art.characters[characterId];
  const look =
    outfit && outfit !== 'default'
      ? base.outfits?.[outfit] ?? base.look
      : base.look;
  const style = art.characterStyle.replace(/waist-up,\s*/g, 'full-length, ');
  return `${look}. ${FULL_LOOK_FRAMING}. ${style}`;
}

export function facePrompt(
  art: ArtManifest,
  characterId: string,
  expression: string,
  outfit?: string,
): string {
  const base = art.characters[characterId];
  const c = outfit
    ? { ...base, look: base.outfits?.[outfit] ?? base.look }
    : base;
  const expr =
    c.expressionOverrides?.[expression] ??
    c.extraExpressions?.[expression] ??
    (EXPRESSION_PROMPTS as Record<string, string>)[expression] ??
    `${expression} expression`;
  return `${c.look}, ${expr}. ${c.framing ?? FACE_FRAMING}. ${
    art.characterStyle
  }`;
}
