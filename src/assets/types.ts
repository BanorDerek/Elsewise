// src/assets/types.ts
import type { ImageSourcePropType } from 'react-native';

export interface StoryAssets {
  backgrounds: Record<string, ImageSourcePropType>;
  /** faces[characterArtId][expression] */
  faces: Record<string, Record<string, ImageSourcePropType>>;
  /** "character/expression" for faces with a transparent background. */
  cutouts?: string[];
  /** Clue close-ups by key (items/<key>.png), e.g. the coral bracelet. */
  items?: Record<string, ImageSourcePropType>;
}

export type AssetRegistry = Record<string, StoryAssets>;
