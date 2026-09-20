// src/assets/characters.ts
//
// Every character needs all 5 expression images. Drop your face-card art
// into assets/characters/<id>/ using these exact filenames (normal.png,
// happy.png, sad.png, angry.png, confused.png), or edit the paths below to
// match whatever you already have.

import { CharacterDef } from '../engine/types';

// Update the type to use CharacterDef
export const characters: Record<string, CharacterDef> = {
  amaka: {
    id: 'amaka',
    name: 'Amaka',
    expressions: {
      normal: require('../../assets/characters/amaka/normal.png'),
      happy: require('../../assets/characters/amaka/happy.png'),
      sad: require('../../assets/characters/amaka/sad.png'),
      angry: require('../../assets/characters/amaka/angry.png'),
      confused: require('../../assets/characters/amaka/confused.png'),
      shocked: require('../../assets/characters/amaka/shocked.png'),
    },
  },
  tunde: {
    id: 'tunde',
    name: 'Tunde',
    expressions: {
      normal: require('../../assets/characters/tunde/normal.png'),
      happy: require('../../assets/characters/tunde/happy.png'),
      sad: require('../../assets/characters/tunde/sad.png'),
      angry: require('../../assets/characters/tunde/angry.png'),
      confused: require('../../assets/characters/tunde/confused.png'),
      shocked: require('../../assets/characters/tunde/shocked.png'),
    },
  },
  folake: {
    id: 'folake',
    name: 'Aunt Folake',
    expressions: {
      normal: require('../../assets/characters/folake/normal.png'),
      happy: require('../../assets/characters/folake/happy.png'),
      sad: require('../../assets/characters/folake/sad.png'),
      angry: require('../../assets/characters/folake/angry.png'),
      confused: require('../../assets/characters/folake/confused.png'),
      shocked: require('../../assets/characters/folake/shocked.png'),
    },
  },
  obi: {
    id: 'obi',
    name: 'Obi',
    expressions: {
      normal: require('../../assets/characters/obi/normal.png'),
      happy: require('../../assets/characters/obi/happy.png'),
      sad: require('../../assets/characters/obi/sad.png'),
      angry: require('../../assets/characters/obi/angry.png'),
      confused: require('../../assets/characters/obi/confused.png'),
      shocked: require('../../assets/characters/obi/shocked.png'),
    },
  },
  stranger: {
    id: 'stranger', // FIXED: was 'stanger'
    name: '???',
    expressions: {
      normal: require('../../assets/characters/stranger/normal.png'),
      happy: require('../../assets/characters/stranger/happy.png'),
      sad: require('../../assets/characters/stranger/sad.png'),
      angry: require('../../assets/characters/stranger/angry.png'),
      confused: require('../../assets/characters/stranger/confused.png'),
      shocked: require('../../assets/characters/stranger/shocked.png'),
      haunting: require('../../assets/characters/stranger/haunting.png'),
    },
  },
};

export function getCharacter(id: string): CharacterDef | undefined {
  return characters[id];
}