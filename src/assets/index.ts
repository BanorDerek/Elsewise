// src/assets/index.ts
//
// One place to look up any image. Story files refer to art by key only
// (e.g. background 'suya_spot_night', face 'amaka' + 'sad'); the generated
// registry maps keys to bundled files.

import type { ImageSourcePropType } from 'react-native';
import { ASSETS } from './registry.generated';

export const PLACEHOLDER_BACKGROUND: ImageSourcePropType = require('../../assets/app/placeholder_background.png');

export interface ResolvedImage {
  source: ImageSourcePropType;
  /** True when the real art has not been added yet. */
  missing: boolean;
  /** The file the app looked for, for the dev-mode "art missing" label. */
  expectedPath: string;
  /** Faces only: a cut-out with a transparent background (shown as a standing figure). */
  cutout?: boolean;
}

export function getBackground(storyId: string, key: string): ResolvedImage {
  const source = ASSETS[storyId]?.backgrounds[key];
  return {
    source: source ?? PLACEHOLDER_BACKGROUND,
    missing: !source,
    expectedPath: `assets/stories/${storyId}/backgrounds/${key}.png`,
  };
}

/**
 * A character's face card. Falls back to their "normal" face if the exact
 * expression is missing, and to null (initials badge) if they have no art.
 */
export function getFace(storyId: string, artId: string, expression = 'normal'): ResolvedImage | null {
  const set = ASSETS[storyId]?.faces[artId];
  const expectedPath = `assets/stories/${storyId}/characters/${artId}/${expression}.png`;
  if (!set) return null;
  const cutouts = ASSETS[storyId]?.cutouts ?? [];
  const exact = set[expression];
  if (exact) return { source: exact, missing: false, expectedPath, cutout: cutouts.includes(`${artId}/${expression}`) };
  if (set.normal) return { source: set.normal, missing: true, expectedPath, cutout: cutouts.includes(`${artId}/normal`) };
  return null;
}

/** Cover for story lists: a remote URL, or a bundled background key. */
export function getCover(storyId: string, coverImage: string | undefined): ResolvedImage {
  if (coverImage && /^https?:\/\//.test(coverImage)) {
    return { source: { uri: coverImage }, missing: false, expectedPath: coverImage };
  }
  return getBackground(storyId, coverImage || 'cover');
}

export function hasStoryArt(storyId: string): boolean {
  const a = ASSETS[storyId];
  return !!a && (Object.keys(a.backgrounds).length > 0 || Object.keys(a.faces).length > 0);
}
