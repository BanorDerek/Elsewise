// src/services/storyContent.ts
//
// The server's copy of each story, exported from the app with
// `npm run stories:export` (writes backend/stories/<id>.json).
// Used to look up what a premium choice really costs, so the app can never
// decide its own price, and to check that a claimed ending exists.

import fs from 'fs';
import path from 'path';

interface StoryChoice {
  id: string;
  premium?: boolean;
  gemCost?: number;
}
interface StoryScene {
  id: string;
  choices?: StoryChoice[];
  wardrobe?: { character: string; options: { outfitId: string; gemCost?: number }[] };
  isEnding?: boolean;
  endingId?: string;
  chapter?: number;
  chapterEnd?: boolean;
}
export interface StoryContent {
  id: string;
  scenes: Record<string, StoryScene>;
  endings: Record<string, unknown>;
}

const STORIES_DIR = process.env.STORIES_DIR || path.join(__dirname, '../../stories');
const cache = new Map<string, StoryContent | null>();

export function loadStory(storyId: string): StoryContent | null {
  if (!/^[a-z0-9-]+$/.test(storyId)) return null;
  if (cache.has(storyId)) return cache.get(storyId)!;
  const file = path.join(STORIES_DIR, `${storyId}.json`);
  let story: StoryContent | null = null;
  try {
    story = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    story = null;
  }
  cache.set(storyId, story);
  return story;
}

/**
 * The gem cost of a premium choice, or null if no such premium choice exists.
 * Outfits bought in a wardrobe moment come through as choiceId "outfit:<id>".
 */
export function premiumChoiceCost(storyId: string, sceneId: string, choiceId: string): number | null {
  if (choiceId.startsWith('outfit:')) {
    const outfitId = choiceId.slice('outfit:'.length);
    const option = loadStory(storyId)?.scenes[sceneId]?.wardrobe?.options.find((o) => o.outfitId === outfitId);
    return option?.gemCost && option.gemCost > 0 ? option.gemCost : null;
  }
  const choice = loadStory(storyId)?.scenes[sceneId]?.choices?.find((c) => c.id === choiceId);
  if (!choice || !choice.premium || !choice.gemCost) return null;
  return choice.gemCost;
}

/**
 * True for a final ending id, or for "chapter-N" when chapter N really ends
 * with a chapter break (each chapter completion earns its own reward).
 */
export function endingExists(storyId: string, endingId: string): boolean {
  const story = loadStory(storyId);
  if (!story) return false;
  const chapter = /^chapter-(\d+)$/.exec(endingId);
  if (chapter) {
    const n = Number(chapter[1]);
    return Object.values(story.scenes).some((s) => s.chapterEnd && s.chapter === n);
  }
  return Object.values(story.scenes).some((s) => s.isEnding && (s.endingId ?? s.id) === endingId);
}

/** For tests. */
export function clearStoryCache() {
  cache.clear();
}
