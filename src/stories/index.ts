// src/stories/index.ts
//
// The stories that ship inside the app, so there's something to read the
// first time it opens, even offline. Every other story is downloaded from the
// server (see services/StoryStorageService.ts); scripts and tests use ./all.ts.

import { Story, StoryMetadata } from '../engine/types';
import { owambeSeason } from './owambeSeason';

// Keep builtin.json in step: it decides whose art is bundled with the app.
export const BUILTIN_STORIES: Story[] = [owambeSeason];

export const BUILTIN_BY_ID: Record<string, Story> = Object.fromEntries(
  BUILTIN_STORIES.map(s => [s.id, s]),
);

/** Library entry for a built-in story before the app has reached the server. */
export function builtinMetadata(story: Story): StoryMetadata {
  return {
    id: story.id,
    title: story.title,
    tagline: story.tagline,
    synopsis: story.synopsis,
    coverImage: story.coverImage,
    accessType: 'base',
    group: 'builtin',
    owned: true,
    gemPrice: null,
    productId: null,
    offlineCapable: true,
    downloadable: false,
    downloadSize: 0,
    requiresInternetOnPlay: false,
    price: 0,
    subscriptionTier: 'none',
    version: '1',
    contentVersion: 1,
    lastUpdated: '',
    updateType: 'optional',
    chapters: story.chapters.length,
    estimatedPlayTime: story.estimatedPlayTime,
    genre: story.genre,
    matureContent: story.matureContent ?? false,
    featured: true,
    sortOrder: 0,
    isDownloaded: true,
  };
}
