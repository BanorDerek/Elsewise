// src/sound/index.ts — which stories have sound. Add a story here once its
// sound map exists; stories without one play silently.

import { StorySound } from './types';
import { owambeSeasonSound } from './stories/owambeSeason';

export const STORY_SOUND: Record<string, StorySound> = {
  'owambe-season': owambeSeasonSound,
};

export * from './types';
