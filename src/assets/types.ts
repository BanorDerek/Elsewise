// src/assets/types.ts
import type { ImageSourcePropType } from 'react-native';

export interface StoryAssets {
  backgrounds: Record<string, ImageSourcePropType>;
  /** faces[characterArtId][expression] */
  faces: Record<string, Record<string, ImageSourcePropType>>;
}

export type AssetRegistry = Record<string, StoryAssets>;
