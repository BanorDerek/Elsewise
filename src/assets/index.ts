// src/assets/index.ts
//
// One place to look up any image. Story files refer to art by key only
// (e.g. background 'suya_spot_night', face 'amaka' + 'sad'); the generated
// registry maps keys to bundled files.
//
// Art on the art server (Cloudflare R2, see RemoteArtService) wins over the
// bundled copy, so new or fixed art reaches players without an app update.
// Offline and not yet saved on the phone? The bundled copy is used.

import type { ImageSourcePropType } from 'react-native';
import { useSyncExternalStore } from 'react';
import { ASSETS, UI_ASSETS } from './registry.generated';
import { SHARED_ART } from './shared';
import RemoteArt from '../services/RemoteArtService';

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
  const expectedPath = `assets/stories/${storyId}/backgrounds/${key}.png`;
  const remote = RemoteArt.background(storyId, key);
  if (remote) return { source: { uri: remote.uri }, missing: false, expectedPath };
  const source = ASSETS[storyId]?.backgrounds[key];
  if (!source && SHARED_ART[storyId]) {
    // A sequel borrows the earlier story's picture of the same place.
    const shared = getBackground(SHARED_ART[storyId], key);
    if (!shared.missing) return { ...shared, expectedPath };
  }
  return {
    source: source ?? PLACEHOLDER_BACKGROUND,
    missing: !source,
    expectedPath,
  };
}

/** One exact face: the art server first, then the art bundled in the app. */
function exactFace(storyId: string, setId: string, expression: string): { source: ImageSourcePropType; cutout: boolean } | null {
  const remote = RemoteArt.face(storyId, setId, expression);
  if (remote) return { source: { uri: remote.uri }, cutout: remote.cutout };
  const bundled = ASSETS[storyId]?.faces?.[setId]?.[expression];
  if (!bundled) return SHARED_ART[storyId] ? exactFace(SHARED_ART[storyId], setId, expression) : null;
  return { source: bundled, cutout: (ASSETS[storyId]?.cutouts ?? []).includes(`${setId}/${expression}`) };
}

/**
 * A character's face card. Falls back to their "normal" face if the exact
 * expression is missing, and to null (initials badge) if they have no art.
 * With an outfit, looks in characters/<artId>/<outfit>/ first and falls back
 * to their usual clothes, so a missing outfit never breaks a scene.
 */
export function getFace(storyId: string, artId: string, expression = 'normal', outfit?: string): ResolvedImage | null {
  const setId = outfit ? `${artId}/${outfit}` : artId;
  const expectedPath = `assets/stories/${storyId}/characters/${setId}/${expression}.png`;
  const exact = exactFace(storyId, setId, expression);
  if (exact) return { ...exact, missing: false, expectedPath };
  const normal = exactFace(storyId, setId, 'normal');
  if (normal) return { ...normal, missing: true, expectedPath };
  if (outfit) {
    const usual = getFace(storyId, artId, expression);
    return usual ? { ...usual, missing: true, expectedPath } : null;
  }
  return null;
}

/**
 * The full-length image of a character in an outfit, shown when the reader
 * picks clothes in a wardrobe moment: characters/<artId>/<outfit>/full.png
 * (or characters/<artId>/full.png for their usual clothes). Null until made.
 */
export function getFullLook(storyId: string, artId: string, outfit?: string): { source: ImageSourcePropType; cutout: boolean } | null {
  const setId = outfit && outfit !== 'default' ? `${artId}/${outfit}` : artId;
  return exactFace(storyId, setId, 'full');
}

/**
 * A clue close-up (items/<key>.png), e.g. the bracelet the reader just
 * spotted. Null until the picture has been made, so the scene simply goes on.
 */
export function getItem(storyId: string, key: string): ImageSourcePropType | null {
  const remote = RemoteArt.item(storyId, key);
  if (remote) return { uri: remote.uri };
  const bundled = ASSETS[storyId]?.items?.[key];
  if (bundled) return bundled;
  return SHARED_ART[storyId] ? getItem(SHARED_ART[storyId], key) : null;
}

/** Cover for story lists: a remote URL, or a bundled background key. */
export function getCover(storyId: string, coverImage: string | undefined): ResolvedImage {
  if (coverImage && /^https?:\/\//.test(coverImage)) {
    return { source: { uri: coverImage }, missing: false, expectedPath: coverImage };
  }
  return getBackground(storyId, coverImage || 'cover');
}

export function hasStoryArt(storyId: string): boolean {
  if (RemoteArt.hasStory(storyId)) return true;
  if (SHARED_ART[storyId] && hasStoryArt(SHARED_ART[storyId])) return true;
  const a = ASSETS[storyId];
  return !!a && (Object.keys(a.backgrounds).length > 0 || Object.keys(a.faces).length > 0);
}

/**
 * Redraws the calling screen when the art list arrives from the server or the
 * phone goes online/offline, so pictures switch to the right source.
 */
export function useArtVersion(): number {
  return useSyncExternalStore(RemoteArt.subscribe, RemoteArt.getVersion);
}

/** An app-wide picture from assets/app/ui/ (e.g. 'curtain'), or null if it hasn't been added. */
export function getUiImage(name: string): ImageSourcePropType | null {
  return (UI_ASSETS as Record<string, ImageSourcePropType | undefined>)[name] ?? null;
}
