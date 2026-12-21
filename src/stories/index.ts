// src/stories/index.ts
//
// Every story bundled with the app. To add one:
//   1. write src/stories/<yourStory>.ts (see owambeSeason.ts for the pattern)
//   2. add it to BUNDLED_STORIES below with its store listing
//   3. add its art prompts in content/art/<story-id>.ts
//   4. run: npm run stories:check

import { Story, StoryMetadata } from '../engine/types';
import { bloodOfOrisha } from './bloodOfOrisha';
import { owambeSeason } from './owambeSeason';
import { owambeSeason2 } from './owambeSeason2';
import { theFourthFloor } from './theFourthFloor';
import { harmattanHomecoming } from './harmattanHomecoming';
import { neonLagoon } from './neonLagoon';
import { theBronzeJob } from './theBronzeJob';

type Listing = Pick<StoryMetadata, 'accessType' | 'price'> & { featured?: boolean };

interface BundledStory {
  story: Story;
  listing: Listing;
}

export const BUNDLED_STORIES: BundledStory[] = [
  { story: bloodOfOrisha, listing: { accessType: 'base', price: 0, featured: true } },
  { story: owambeSeason, listing: { accessType: 'base', price: 0 } },
  { story: owambeSeason2, listing: { accessType: 'base', price: 0 } },
  { story: theFourthFloor, listing: { accessType: 'base', price: 0 } },
  { story: harmattanHomecoming, listing: { accessType: 'base', price: 0 } },
  { story: neonLagoon, listing: { accessType: 'base', price: 0 } },
  { story: theBronzeJob, listing: { accessType: 'base', price: 0 } },
];

export const STORIES_BY_ID: Record<string, Story> = Object.fromEntries(
  BUNDLED_STORIES.map(({ story }) => [story.id, story]),
);

export const FEATURED_STORY_ID =
  BUNDLED_STORIES.find((s) => s.listing.featured)?.story.id ?? BUNDLED_STORIES[0].story.id;

export const CATALOG_VERSION = '3.0.0';
export const CATALOG_DATE = '2026-12-19';

export function metadataFor({ story, listing }: BundledStory): StoryMetadata {
  return {
    id: story.id,
    title: story.title,
    tagline: story.tagline,
    synopsis: story.synopsis,
    coverImage: story.coverImage,
    accessType: listing.accessType,
    offlineCapable: true,
    downloadable: false,
    downloadSize: 0,
    requiresInternetOnPlay: false,
    price: listing.price,
    subscriptionTier: 'none',
    version: CATALOG_VERSION,
    lastUpdated: CATALOG_DATE,
    updateType: 'optional',
    chapters: story.chapters.length,
    estimatedPlayTime: story.estimatedPlayTime,
    genre: story.genre,
    matureContent: story.matureContent ?? false,
    isDownloaded: true,
  };
}

export const BUNDLED_METADATA: StoryMetadata[] = BUNDLED_STORIES.map(metadataFor);
