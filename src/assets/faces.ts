// src/assets/faces.ts
//
// Registry of every face-card image, keyed by "{characterId}_{expression}",
// e.g. "folake_sad", "amaka_shocked". A story's CharacterDef.expressions
// maps each mood to one of these keys — this file is the ONLY place image
// paths are registered (RN's require() needs a static path per file).
//
// Actual image files live per-character in their own folder, with plain
// expression names (no character prefix on the filename itself):
//   assets/characters/amaka/normal.png
//   assets/characters/amaka/happy.png
//   assets/characters/amaka/sad.png
//   assets/characters/amaka/angry.png
//   assets/characters/amaka/confused.png
//   assets/characters/amaka/shocked.png
// ...and the same 6 files under assets/characters/folake/ and
// assets/characters/tunde/.
//
// IMPORTANT: only require() files that actually exist on disk — an entry
// pointing at a missing file crashes the Metro bundle immediately. Professor
// Eze is deliberately left out below until his art exists; his scene will
// just render without a face card (falls back to no image) rather than
// crashing the app. Add his 6 lines back in once assets/characters/professor/
// has all 6 files.

export const faces: Record<string, any> = {
  folake_normal: require('../../assets/characters/folake/normal.png'),
  folake_happy: require('../../assets/characters/folake/happy.png'),
  folake_sad: require('../../assets/characters/folake/sad.png'),
  folake_angry: require('../../assets/characters/folake/angry.png'),
  folake_confused: require('../../assets/characters/folake/confused.png'),
  folake_shocked: require('../../assets/characters/folake/shocked.png'),

  amaka_normal: require('../../assets/characters/amaka/normal.png'),
  amaka_happy: require('../../assets/characters/amaka/happy.png'),
  amaka_sad: require('../../assets/characters/amaka/sad.png'),
  amaka_angry: require('../../assets/characters/amaka/angry.png'),
  amaka_confused: require('../../assets/characters/amaka/confused.png'),
  amaka_shocked: require('../../assets/characters/amaka/shocked.png'),

  tunde_normal: require('../../assets/characters/tunde/normal.png'),
  tunde_happy: require('../../assets/characters/tunde/happy.png'),
  tunde_sad: require('../../assets/characters/tunde/sad.png'),
  tunde_angry: require('../../assets/characters/tunde/angry.png'),
  tunde_confused: require('../../assets/characters/tunde/confused.png'),
  tunde_shocked: require('../../assets/characters/tunde/shocked.png'),

  professor_normal: require('../../assets/characters/professor/normal.png'),
  professor_happy: require('../../assets/characters/professor/happy.png'),
  professor_sad: require('../../assets/characters/professor/sad.png'),
  professor_angry: require('../../assets/characters/professor/angry.png'),
  professor_confused: require('../../assets/characters/professor/confused.png'),
  professor_shocked: require('../../assets/characters/professor/shocked.png'),

  // ============ STRANGER FACES ============
  stranger_normal: require('../../assets/characters/stranger/normal.png'),
  stranger_haunting: require('../../assets/characters/stranger/haunting.png'),
  stranger_happy: require('../../assets/characters/stranger/happy.png'),
  stranger_sad: require('../../assets/characters/stranger/sad.png'),
  stranger_angry: require('../../assets/characters/stranger/angry.png'),
  stranger_confused: require('../../assets/characters/stranger/confused.png'),
  stranger_shocked: require('../../assets/characters/stranger/shocked.png'),
};

export const FALLBACK_FACE = require('../../assets/characters/amaka/normal.png');

export function getFace(key: string | undefined): any {
  if (!key) return FALLBACK_FACE;
  return faces[key] ?? FALLBACK_FACE;
}