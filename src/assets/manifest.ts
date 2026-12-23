// src/assets/manifest.ts
//
// Shape of manifest.json on the art server (https://assets.banorinc.com),
// written by scripts/upload-art.mjs.

export interface ArtFile {
  /** Path on the art server, e.g. stories/x/backgrounds/market.3f9a1c2b7d.webp */
  path: string;
  bytes: number;
  /** Faces only: transparent background (shown as a standing figure). */
  cutout?: boolean;
}

export interface StoryArtManifest {
  updatedAt: string;
  totalBytes: number;
  backgrounds: Record<string, ArtFile>;
  /** faces["<characterId>"] or faces["<characterId>/<outfit>"][expression] */
  faces: Record<string, Record<string, ArtFile>>;
  /** Clue close-ups by key. */
  items?: Record<string, ArtFile>;
  /** Looping music by key (MP3). */
  music?: Record<string, ArtFile>;
  /** Looping ambience by key (MP3). */
  ambience?: Record<string, ArtFile>;
}

export interface ArtManifest {
  version: number;
  generatedAt?: string;
  stories: Record<string, StoryArtManifest>;
}

export function storyFiles(story: StoryArtManifest | undefined): ArtFile[] {
  if (!story) return [];
  const faces = Object.values(story.faces).flatMap((set) => Object.values(set));
  return [
    ...Object.values(story.backgrounds),
    ...faces,
    ...Object.values(story.items ?? {}),
    ...Object.values(story.music ?? {}),
    ...Object.values(story.ambience ?? {}),
  ];
}

export function isArtManifest(value: unknown): value is ArtManifest {
  const m = value as ArtManifest | null;
  return !!m && typeof m === 'object' && typeof m.version === 'number' && !!m.stories && typeof m.stories === 'object';
}
