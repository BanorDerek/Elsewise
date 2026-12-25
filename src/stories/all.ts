// src/stories/all.ts
//
// Every story in the repo. Used by the scripts (check, export, docs) and the
// tests, never by the app itself: the app only bundles the built-in stories
// listed in ./index.ts and downloads the rest from the server.
//
// To add a story:
//   1. write src/stories/<yourStory>.ts (see owambeSeason.ts for the pattern)
//   2. add it to ALL_STORIES below
//   3. add its art prompts in content/art/<story-id>.ts
//   4. run: npm run stories:check
//   5. run: npm run stories:export, then deploy the backend; it arrives hidden,
//      and you release it from the dashboard

import { Story } from '../engine/types';
import { bloodOfOrisha } from './bloodOfOrisha';
import { owambeSeason } from './owambeSeason';
import { owambeSeason2 } from './owambeSeason2';
import { theFourthFloor } from './theFourthFloor';
import { harmattanHomecoming } from './harmattanHomecoming';
import { neonLagoon } from './neonLagoon';
import { theBronzeJob } from './theBronzeJob';

export const ALL_STORIES: { story: Story }[] = [
  { story: owambeSeason },
  { story: owambeSeason2 },
  { story: bloodOfOrisha },
  { story: theFourthFloor },
  { story: harmattanHomecoming },
  { story: neonLagoon },
  { story: theBronzeJob },
];

export const STORIES_BY_ID: Record<string, Story> = Object.fromEntries(
  ALL_STORIES.map(({ story }) => [story.id, story]),
);
