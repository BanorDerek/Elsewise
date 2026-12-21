// src/sound/index.ts — which stories have sound. Add a story here once its
// sound map exists; stories without one play silently.

import { StorySound } from './types';
import { owambeSeasonSound } from './stories/owambeSeason';
import { owambeSeason2Sound } from './stories/owambeSeason2';

export const STORY_SOUND: Record<string, StorySound> = {
  'owambe-season': owambeSeasonSound,
  'owambe-season-2': owambeSeason2Sound,
};

export * from './types';
